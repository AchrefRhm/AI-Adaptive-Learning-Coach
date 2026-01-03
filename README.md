# 🎓 AI Learning Coach

**Created by AchrefRhoiuma**

An intelligent, adaptive learning platform that personalizes education using AI-powered features. Replace passive learning with intelligent guidance that adapts to your pace, style, and needs.

![AI Learning Coach Banner](https://images.pexels.com/photos/5905708/pexels-photo-5905708.jpeg?auto=compress&cs=tinysrgb&w=1260&h=400&dpr=1)

---

## 🌟 Features

### 🎯 Personalized Learning Roadmaps
- **Skill Assessment**: Intelligent evaluation of your current knowledge level
- **Goal-Based Planning**: Custom learning paths tailored to your objectives
- **Dynamic Curriculum**: AI-generated topics that adapt to your learning journey

### 🧠 Adaptive Learning Engine
- **Multiple Explanation Styles**:
  - Simple explanations for beginners
  - Detailed technical breakdowns
  - Real-world analogies
  - Practical examples
- **Knowledge Gap Detection**: Automatically identifies areas where you struggle
- **Smart Recommendations**: Suggests alternative learning approaches when you need help

### 📝 Interactive Quizzes
- **Auto-Generated Questions**: AI creates relevant quizzes for each topic
- **Instant Feedback**: Get explanations for correct and incorrect answers
- **Performance Tracking**: Monitor your quiz scores over time
- **Adaptive Difficulty**: Questions adjust based on your skill level

### 📊 Progress Analytics
- **Visual Progress Tracking**: Beautiful charts showing your learning journey
- **Time Investment**: Track how much time you spend on each topic
- **Completion Metrics**: See your overall progress at a glance
- **Learning Insights**: Understand your strengths and areas for improvement

### 🔒 Secure & Private
- **User Authentication**: Secure email/password authentication with Supabase
- **Data Privacy**: Your learning data is private and protected
- **Row-Level Security**: Database policies ensure data isolation

---

## 🏗️ Tech Stack

### Frontend
- **React 18** - Modern UI library
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Beautiful, responsive design
- **Vite** - Lightning-fast build tool
- **Lucide React** - Beautiful icon library

### Backend
- **Supabase** - Backend-as-a-Service
  - PostgreSQL Database
  - Authentication
  - Row Level Security
  - Edge Functions

### AI Features
- **Supabase Edge Functions** - Serverless AI-powered features
  - Learning path generation
  - Quiz creation
  - Adaptive explanations

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ installed
- npm or yarn package manager
- Supabase account (already configured)

### Installation

1. **Clone or download the project**
   ```bash
   cd project-directory
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**

   The `.env` file is already configured with Supabase credentials:
   ```
   VITE_SUPABASE_URL=your-supabase-url
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**

   Navigate to `http://localhost:5173`

---

## 📱 User Journey

### 1. Authentication
![Login Screen](https://images.pexels.com/photos/5905709/pexels-photo-5905709.jpeg?auto=compress&cs=tinysrgb&w=800)

**Sign up or log in** to start your learning journey. The platform uses secure authentication to protect your data.

### 2. Onboarding
![Onboarding Flow](https://images.pexels.com/photos/5940841/pexels-photo-5940841.jpeg?auto=compress&cs=tinysrgb&w=800)

**Tell us about yourself:**
- What's your name?
- What do you want to learn?
- What's your current skill level? (Beginner, Intermediate, Advanced, Expert)
- How do you learn best? (Visual, Reading, Practical, Interactive)
- What are your learning goals?

### 3. Dashboard
![Dashboard View](https://images.pexels.com/photos/4144923/pexels-photo-4144923.jpeg?auto=compress&cs=tinysrgb&w=800)

**Your personalized learning hub:**
- View your overall progress
- See completed topics
- Track time invested
- Access your learning path
- Start new topics or review completed ones

### 4. Learning Mode
![Topic Learning](https://images.pexels.com/photos/5940721/pexels-photo-5940721.jpeg?auto=compress&cs=tinysrgb&w=800)

**Choose your learning style:**
- Switch between explanation styles on-the-fly
- Indicate if you understand or need more help
- The AI adapts to your needs
- Track time spent on each topic

### 5. Quiz Challenge
![Quiz Interface](https://images.pexels.com/photos/5905492/pexels-photo-5905492.jpeg?auto=compress&cs=tinysrgb&w=800)

**Test your knowledge:**
- Auto-generated questions based on the topic
- Multiple choice format
- Instant feedback with explanations
- Performance scoring and recommendations

### 6. Progress Analytics
![Progress Tracking](https://images.pexels.com/photos/6476808/pexels-photo-6476808.jpeg?auto=compress&cs=tinysrgb&w=800)

**Track your growth:**
- Overall progress percentage
- Average quiz scores
- Time invested
- Knowledge gaps identified
- Topic-by-topic breakdown

---

## 🎨 Key Features in Detail

### Adaptive Learning Algorithm

The platform uses intelligent logic to adapt to your needs:

1. **Knowledge Gap Detection**
   - Automatically detects when you struggle with a topic
   - Suggests alternative explanation styles
   - Tracks improvement over time

2. **Multiple Explanation Styles**
   - **Simple**: Easy-to-understand explanations for beginners
   - **Detailed**: In-depth technical content
   - **Analogy**: Real-world comparisons
   - **Example**: Practical use cases

3. **Progressive Learning**
   - Topics unlock sequentially
   - Previous topic completion required
   - Prevents overwhelm by pacing content

4. **Performance-Based Mastery**
   - High quiz scores (80%+) mark topics as "mastered"
   - Low scores (70%-) identify knowledge gaps
   - Adaptive recommendations based on performance

### Database Architecture

```
user_profiles
├── User information
├── Skill level
├── Learning preferences
└── Goals

learning_paths
├── Personalized roadmaps
├── Topic sequence
└── Estimated duration

topics
├── Learning content
├── Multiple explanations
├── Prerequisites
└── Quizzes

progress_tracking
├── Completion percentage
├── Time spent
├── Status (not started, in progress, completed, mastered)
└── Timestamps

quiz_attempts
├── Scores
├── Answers
└── Time taken

knowledge_gaps
├── Detected weaknesses
├── Severity level
└── Resolution status
```

---

## 🔧 Project Structure

```
src/
├── components/
│   ├── Auth/
│   │   ├── Login.tsx          # Login component
│   │   └── Signup.tsx         # Signup component
│   ├── Onboarding/
│   │   └── OnboardingFlow.tsx # 4-step onboarding
│   ├── Dashboard/
│   │   └── Dashboard.tsx      # Main dashboard
│   ├── Topic/
│   │   └── TopicLearning.tsx  # Learning interface
│   ├── Quiz/
│   │   └── QuizComponent.tsx  # Quiz system
│   └── Progress/
│       └── ProgressTracking.tsx # Analytics
├── contexts/
│   └── AuthContext.tsx        # Auth state management
├── lib/
│   ├── supabase.ts           # Supabase client
│   └── database.types.ts     # TypeScript types
├── App.tsx                    # Main app component
└── main.tsx                   # Entry point

supabase/
└── migrations/
    └── create_learning_coach_schema.sql  # Database schema
```

---

## 🛠️ Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run typecheck` - Check TypeScript types

### Environment Variables

```env
VITE_SUPABASE_URL=your-supabase-project-url
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

---

## 🎯 Use Cases

### For Students
- Learn new subjects at your own pace
- Get personalized study plans
- Track your progress visually
- Identify and fix knowledge gaps

### For Career Switchers
- Build skills for a new career
- Follow structured learning paths
- Validate knowledge with quizzes
- Monitor your growth over time

### For Lifelong Learners
- Explore topics that interest you
- Learn in your preferred style
- Stay motivated with progress tracking
- Challenge yourself with quizzes

---

## 📈 Future Enhancements

- [ ] AI-powered chat tutor
- [ ] Spaced repetition system
- [ ] Peer learning communities
- [ ] Certificate generation
- [ ] Mobile app (React Native)
- [ ] Video content integration
- [ ] Collaborative learning paths
- [ ] Gamification and achievements
- [ ] Advanced analytics dashboard
- [ ] Integration with external learning resources

---

## 🔐 Security Features

- **Row Level Security (RLS)**: Database policies ensure users can only access their own data
- **Authentication**: Secure email/password authentication via Supabase
- **Environment Variables**: Sensitive keys stored securely
- **HTTPS**: All communications encrypted
- **Input Validation**: Protection against SQL injection and XSS

---

## 🤝 Contributing

Contributions are welcome! Here's how you can help:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📝 License

This project is open source and available under the MIT License.

---

## 👨‍💻 Created By

**AchrefRhoiuma**

A passionate developer committed to making education accessible, personalized, and effective through technology.

---

## 🙏 Acknowledgments

- **Supabase** - For the amazing backend platform
- **React Team** - For the incredible UI library
- **Tailwind CSS** - For beautiful, utility-first styling
- **Lucide** - For the beautiful icon set
- **Pexels** - For free stock images

---

## 📧 Support

If you encounter any issues or have questions:

1. Check the documentation above
2. Review the code examples
3. Open an issue on GitHub
4. Contact the development team

---

## 🌟 Show Your Support

If you found this project helpful, please give it a ⭐️!

---

**Happy Learning! 🎓✨**

*Remember: The best time to start learning was yesterday. The second best time is now.*
