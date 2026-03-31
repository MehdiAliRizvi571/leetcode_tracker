# LeetCode Tracker - Feature Guide

## ✅ Implemented Features

### 1. **People Management** (People Tab)
- ✅ **Add new people** - Click "Add Person" button
- ✅ **Edit names** - Click the edit icon (pencil) next to any person
- ✅ **Deactivate/Reactivate** - Toggle active status (inactive members won't get new tasks)
- ✅ View join dates and leave dates

### 2. **Question Management** (Questions Tab)
- ✅ **Add custom questions** - Click "Add Question" with title, URL, category, and difficulty
- ✅ **Delete questions** - Click trash icon to remove questions
- ✅ **Mark as Solved** - Click green checkmark to manually move unsolved questions to solved pool
- ✅ **Filter by category** - Dropdown filter to view questions by topic:
  - Arrays & Hashing
  - Two Pointers
  - Sliding Window
  - Stack
  - Binary Search
  - Linked List
  - Trees
  - Tries
  - Heap / Priority Queue
  - Backtracking
  - Graphs
  - Advanced Graphs
  - 1-D DP
  - 2-D DP
  - Greedy
  - Intervals
  - Math & Geometry
  - Bit Manipulation
- ✅ View all 150 NeetCode questions with categories

### 3. **Main Dashboard**
- ✅ Today's review question (everyone must complete)
- ✅ Individual checkboxes for each person's review completion
- ✅ Explanation tasks with assignees
- ✅ Mark tasks as DONE or MISSED
- ✅ Penalty board showing sandwich debts
- ✅ Master question sheet with all questions and categories
- ✅ "Start New Day" button for manual day rollover

### 4. **Pool Views**
- ✅ **Unsolved Pool** - All questions not yet solved (with categories)
- ✅ **Solved Pool** - All completed questions with last review dates (with categories)

### 5. **Authentication**
- ✅ Shared passcode login
- ✅ Session management with cookies
- ✅ Automatic redirect to login if not authenticated

### 6. **Database**
- ✅ PostgreSQL with Prisma ORM
- ✅ All 150 NeetCode questions seeded with categories
- ✅ 3 default members (A, B, C)
- ✅ 5 initially solved questions

## 🎨 UI/UX
- ✅ LeetCode-styled dark theme (slate/orange color scheme)
- ✅ Responsive tables with hover effects
- ✅ Color-coded difficulty badges (Easy=green, Medium=yellow, Hard=red)
- ✅ Status badges for pool status
- ✅ Toast notifications for all actions
- ✅ Confirmation dialogs for destructive actions
- ✅ Loading states on buttons

## 🔄 Daily Workflow
1. Click "Start New Day" to create today's plan
2. System automatically:
   - Promotes yesterday's explained questions to SOLVED
   - Selects 1 random question from SOLVED pool for review
   - Selects 2 new questions from UNSOLVED pool for explanation
   - Assigns tasks to random active members
3. Everyone marks their review completion
4. Assignees complete their explanation tasks
5. Mark tasks as DONE or MISSED
6. Missed explanations automatically generate penalties

## 📊 Current Database State
- **150 questions** total (all NeetCode 150 with categories)
- **5 initially solved** questions
- **3 default members** (A, B, C)
- Ready for daily plan creation

## 🚀 How to Use

### Managing People
1. Go to **People** tab
2. Click **"Add Person"** to add new team members
3. Click **edit icon** (pencil) to rename anyone
4. Click **"Deactivate"** to remove someone from task assignments (they can be reactivated later)

### Managing Questions
1. Go to **Questions** tab
2. Use **category filter** dropdown to view specific topics
3. Click **green checkmark** to manually mark a question as solved
4. Click **"Add Question"** to add custom questions beyond NeetCode 150
5. Click **trash icon** to delete questions

### Daily Operations
1. Click **"Start New Day"** each morning (or set up cron)
2. Everyone checks off their review completion
3. Assignees mark explanation tasks as DONE or MISSED
4. View penalty board for outstanding sandwich debts
5. Check off penalties when settled

## 🎯 All Requirements Met
✅ All 150 NeetCode questions with categories  
✅ Category-based filtering  
✅ Manual question status changes (unsolved → solved)  
✅ People name editing  
✅ Add/remove people  
✅ Add/remove questions  
✅ Beautiful LeetCode-styled UI  
✅ Full CRUD operations  
✅ Daily plan automation  
✅ Penalty tracking  
✅ Review system  
