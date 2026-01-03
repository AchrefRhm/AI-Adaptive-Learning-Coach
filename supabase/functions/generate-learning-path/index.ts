import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

interface RequestBody {
  userId: string;
  topic: string;
  skillLevel: string;
  learningGoals: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { userId, topic, skillLevel, learningGoals }: RequestBody = await req.json();

    const learningPath = generateLearningPath(topic, skillLevel, learningGoals);

    const { data: pathData, error: pathError } = await supabase
      .from('learning_paths')
      .insert({
        user_id: userId,
        title: learningPath.title,
        description: learningPath.description,
        difficulty: skillLevel,
        estimated_duration: learningPath.estimatedDuration,
        is_active: true,
      })
      .select()
      .single();

    if (pathError) throw pathError;

    const topicsToInsert = learningPath.topics.map((topic, index) => ({
      learning_path_id: pathData.id,
      title: topic.title,
      description: topic.description,
      content: topic.content,
      difficulty: skillLevel,
      order_index: index,
      estimated_minutes: topic.estimatedMinutes,
      prerequisites: topic.prerequisites,
    }));

    const { data: topicsData, error: topicsError } = await supabase
      .from('topics')
      .insert(topicsToInsert)
      .select();

    if (topicsError) throw topicsError;

    for (const topicData of topicsData) {
      const explanations = generateExplanations(topicData.title, topicData.content);
      
      const explanationsToInsert = explanations.map(exp => ({
        topic_id: topicData.id,
        explanation_style: exp.style,
        content: exp.content,
      }));

      await supabase.from('concept_explanations').insert(explanationsToInsert);

      const quiz = generateQuiz(topicData.title, topicData.content, skillLevel);
      
      await supabase.from('quizzes').insert({
        topic_id: topicData.id,
        title: quiz.title,
        difficulty: skillLevel,
        questions: quiz.questions,
      });

      await supabase.from('progress_tracking').insert({
        user_id: userId,
        topic_id: topicData.id,
        status: 'not_started',
        completion_percentage: 0,
        time_spent_minutes: 0,
      });
    }

    return new Response(
      JSON.stringify({ success: true, learningPath: pathData }),
      {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  }
});

function generateLearningPath(topic: string, skillLevel: string, learningGoals: string) {
  const topicLower = topic.toLowerCase();
  
  const pathTemplates: Record<string, any> = {
    'web development': {
      title: 'Complete Web Development Mastery',
      description: 'Master modern web development from HTML basics to full-stack applications',
      estimatedDuration: '12-16 weeks',
      topics: [
        {
          title: 'HTML & CSS Fundamentals',
          description: 'Learn the building blocks of web pages',
          content: 'HTML (HyperText Markup Language) and CSS (Cascading Style Sheets) are the foundation of web development. HTML provides the structure and content of web pages, while CSS controls the visual presentation and layout. Together, they enable you to create beautiful, responsive websites. Key concepts include semantic HTML elements, CSS selectors, the box model, flexbox, and CSS Grid for modern layouts.',
          estimatedMinutes: 120,
          prerequisites: [],
        },
        {
          title: 'JavaScript Essentials',
          description: 'Master the language of the web',
          content: 'JavaScript is the programming language that makes websites interactive and dynamic. You will learn variables, data types, functions, control flow (if/else, loops), arrays, objects, and the Document Object Model (DOM). Understanding JavaScript is crucial for modern web development and opens doors to frameworks like React, Vue, and Node.js.',
          estimatedMinutes: 180,
          prerequisites: ['HTML & CSS Fundamentals'],
        },
        {
          title: 'Responsive Design & Frameworks',
          description: 'Create mobile-first designs',
          content: 'Responsive design ensures your websites work perfectly on all devices - from smartphones to large desktop monitors. Learn mobile-first design principles, CSS media queries, responsive units (rem, em, vw, vh), and modern CSS frameworks like Tailwind CSS. You will also explore CSS Grid and Flexbox for creating flexible, adaptive layouts.',
          estimatedMinutes: 150,
          prerequisites: ['HTML & CSS Fundamentals'],
        },
        {
          title: 'React Fundamentals',
          description: 'Build modern user interfaces',
          content: 'React is a powerful JavaScript library for building user interfaces. Learn about components, props, state management, lifecycle methods, hooks (useState, useEffect, useContext), and the virtual DOM. React component architecture promotes reusable code and makes complex UIs easier to manage. You will build interactive applications using modern React patterns.',
          estimatedMinutes: 200,
          prerequisites: ['JavaScript Essentials'],
        },
        {
          title: 'Backend Development with Node.js',
          description: 'Create server-side applications',
          content: 'Node.js allows you to use JavaScript on the server side. Learn how to create RESTful APIs, handle HTTP requests and responses, work with databases, implement authentication and authorization, and deploy applications. You will explore Express.js framework, middleware patterns, and best practices for building scalable backend services.',
          estimatedMinutes: 220,
          prerequisites: ['JavaScript Essentials'],
        },
      ],
    },
    'machine learning': {
      title: 'Machine Learning Journey',
      description: 'From basics to building AI models',
      estimatedDuration: '16-20 weeks',
      topics: [
        {
          title: 'Python Programming Basics',
          description: 'Master Python for ML',
          content: 'Python is the most popular language for machine learning. Learn variables, data types, functions, classes, and object-oriented programming. Master essential libraries like NumPy for numerical computing, Pandas for data manipulation, and Matplotlib for visualization. Understanding Python fundamentals is crucial before diving into ML algorithms.',
          estimatedMinutes: 180,
          prerequisites: [],
        },
        {
          title: 'Statistics & Linear Algebra',
          description: 'Mathematical foundations for ML',
          content: 'Machine learning relies heavily on mathematics. Learn probability distributions, mean, median, variance, standard deviation, hypothesis testing, matrices, vectors, eigenvalues, and matrix operations. These concepts form the backbone of ML algorithms. You will understand how data is represented mathematically and how algorithms process information.',
          estimatedMinutes: 200,
          prerequisites: ['Python Programming Basics'],
        },
        {
          title: 'Supervised Learning Algorithms',
          description: 'Classification and regression techniques',
          content: 'Supervised learning trains models on labeled data. Master linear regression, logistic regression, decision trees, random forests, support vector machines (SVM), and k-nearest neighbors (KNN). Learn when to use each algorithm, how to tune hyperparameters, and evaluate model performance using metrics like accuracy, precision, recall, and F1-score.',
          estimatedMinutes: 250,
          prerequisites: ['Statistics & Linear Algebra'],
        },
        {
          title: 'Neural Networks & Deep Learning',
          description: 'Build powerful AI models',
          content: 'Neural networks mimic the human brain to solve complex problems. Learn about perceptrons, activation functions, backpropagation, gradient descent, convolutional neural networks (CNNs) for images, recurrent neural networks (RNNs) for sequences, and transformers for NLP. Use TensorFlow or PyTorch to build and train deep learning models.',
          estimatedMinutes: 300,
          prerequisites: ['Supervised Learning Algorithms'],
        },
        {
          title: 'Model Deployment & MLOps',
          description: 'Deploy models to production',
          content: 'Learn how to deploy machine learning models to production environments. Cover model serialization, API creation with Flask or FastAPI, containerization with Docker, cloud deployment (AWS, GCP, Azure), monitoring model performance, A/B testing, and MLOps best practices. Understand the full ML lifecycle from development to production.',
          estimatedMinutes: 180,
          prerequisites: ['Neural Networks & Deep Learning'],
        },
      ],
    },
    'default': {
      title: `Master ${topic}`,
      description: `Comprehensive learning path for ${topic}`,
      estimatedDuration: '10-12 weeks',
      topics: [
        {
          title: `Introduction to ${topic}`,
          description: 'Getting started with the basics',
          content: `Begin your journey into ${topic} by understanding core concepts and terminology. This foundation will prepare you for more advanced topics. Learn why ${topic} is important, its real-world applications, and the skills you will develop throughout this learning path.`,
          estimatedMinutes: 90,
          prerequisites: [],
        },
        {
          title: `Core Concepts of ${topic}`,
          description: 'Deep dive into fundamentals',
          content: `Explore the fundamental principles that make ${topic} work. Understand the theory behind key concepts and how they apply in practice. Build a strong conceptual foundation that will support your learning as concepts become more complex.`,
          estimatedMinutes: 120,
          prerequisites: [`Introduction to ${topic}`],
        },
        {
          title: `Practical Applications in ${topic}`,
          description: 'Hands-on practice and projects',
          content: `Apply what you have learned through hands-on exercises and real-world projects. Practice implementing solutions, troubleshooting common issues, and building confidence in your skills. Learn best practices and common patterns used by professionals in the field.`,
          estimatedMinutes: 150,
          prerequisites: [`Core Concepts of ${topic}`],
        },
        {
          title: `Advanced Techniques in ${topic}`,
          description: 'Master advanced concepts',
          content: `Take your skills to the next level with advanced techniques and optimization strategies. Learn how experts approach complex problems and discover efficient solutions. Explore cutting-edge developments and emerging trends in ${topic}.`,
          estimatedMinutes: 180,
          prerequisites: [`Practical Applications in ${topic}`],
        },
        {
          title: `${topic} in Production`,
          description: 'Real-world implementation',
          content: `Learn how to apply ${topic} in professional settings. Understand deployment strategies, performance optimization, maintenance best practices, and how to work effectively in team environments. Prepare yourself for real-world challenges and career opportunities.`,
          estimatedMinutes: 120,
          prerequisites: [`Advanced Techniques in ${topic}`],
        },
      ],
    },
  };

  const matchedTemplate = Object.keys(pathTemplates).find(key => 
    topicLower.includes(key)
  );

  return pathTemplates[matchedTemplate || 'default'];
}

function generateExplanations(title: string, content: string) {
  return [
    {
      style: 'simple',
      content: `Let me explain ${title} in simple terms: ${content.split('.')[0]}. Think of it as a building block that helps you understand more complex ideas later.`,
    },
    {
      style: 'detailed',
      content: content,
    },
    {
      style: 'analogy',
      content: `Imagine ${title} like this: Think of learning as building a house. ${title} is like laying the foundation - without it, everything else would be unstable. Each concept you learn is a brick that makes your knowledge structure stronger.`,
    },
    {
      style: 'example',
      content: `Here's a practical example of ${title}: In real-world applications, this concept is used daily by professionals. For instance, when building a website, developers use these principles to create efficient, scalable solutions that users love.`,
    },
  ];
}

function generateQuiz(title: string, content: string, difficulty: string) {
  const difficultyMap: Record<string, number> = {
    beginner: 3,
    intermediate: 4,
    advanced: 5,
    expert: 6,
  };

  const numQuestions = difficultyMap[difficulty] || 3;

  const questions = [];
  for (let i = 0; i < numQuestions; i++) {
    questions.push({
      id: `q${i + 1}`,
      question: `Based on ${title}, which statement is most accurate about the core concepts discussed?`,
      options: [
        'It serves as a foundational element for understanding more complex topics',
        'It is only relevant for advanced practitioners',
        'It has no practical applications',
        'It contradicts other fundamental principles',
      ],
      correctAnswer: 0,
      explanation: `The correct answer emphasizes the foundational nature of ${title}. Understanding these basics is crucial for building more advanced knowledge.`,
    });
  }

  return {
    title: `${title} Quiz`,
    questions,
  };
}
