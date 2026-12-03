const STARTER_PRESETS = [
  {
    id: 'engineering-dsa',
    name: 'Engineering & DSA',
    badge: 'College',
    tagline: 'Weekly college lectures, labs, and daily Java DSA practice.',
    slots: [
      { day_of_week: 'Monday', start_time: '09:00', end_time: '12:00', title: 'Data Structures & COA Lectures', category: 'Study' },
      { day_of_week: 'Monday', start_time: '13:00', end_time: '14:00', title: 'Lunch Break', category: 'Rest' },
      { day_of_week: 'Monday', start_time: '16:30', end_time: '18:00', title: 'Java DSA Practice', category: 'Coding' },
      { day_of_week: 'Tuesday', start_time: '09:00', end_time: '12:00', title: 'Discrete Mathematics', category: 'Study' },
      { day_of_week: 'Tuesday', start_time: '17:00', end_time: '18:30', title: 'Full-Stack Web Project', category: 'Coding' },
      { day_of_week: 'Wednesday', start_time: '09:00', end_time: '12:00', title: 'Java Lab & Practicals', category: 'Study' },
      { day_of_week: 'Wednesday', start_time: '16:30', end_time: '18:00', title: 'DSA Problem Solving', category: 'Coding' },
      { day_of_week: 'Thursday', start_time: '09:00', end_time: '12:00', title: 'College Core Lectures', category: 'Study' },
      { day_of_week: 'Thursday', start_time: '18:00', end_time: '19:00', title: 'Evening Walk', category: 'Fitness' },
      { day_of_week: 'Friday', start_time: '09:00', end_time: '12:00', title: 'Labs & Assignment Review', category: 'Study' },
      { day_of_week: 'Friday', start_time: '17:00', end_time: '18:30', title: 'Weekly DSA Revision', category: 'Coding' },
      { day_of_week: 'Saturday', start_time: '10:30', end_time: '12:30', title: 'Practice Coding Questions', category: 'Coding' },
      { day_of_week: 'Sunday', start_time: '11:00', end_time: '12:00', title: 'Plan Next Week', category: 'Rest' }
    ],
    goals: [
      { title: 'Solve Daily DSA Problems', target_count: 3 },
      { title: 'Complete Study Timer Sessions', target_count: 4 },
      { title: 'Revise Class Notes', target_count: 1 },
      { title: 'Drink Water (Glasses)', target_count: 8 }
    ]
  },
  {
    id: 'exam-prep',
    name: 'Exam Preparation',
    badge: 'Exams',
    tagline: 'Focused revision blocks, PYQs, and short breaks for exams.',
    slots: [
      { day_of_week: 'Monday', start_time: '09:00', end_time: '11:30', title: 'Unit 1 & 2 Core Revision', category: 'Study' },
      { day_of_week: 'Monday', start_time: '15:00', end_time: '17:00', title: 'Previous Year Questions (PYQs)', category: 'Study' },
      { day_of_week: 'Tuesday', start_time: '09:00', end_time: '11:30', title: 'Numerical & Formula Practice', category: 'Study' },
      { day_of_week: 'Tuesday', start_time: '16:00', end_time: '17:30', title: 'Short Notes Summary', category: 'Study' },
      { day_of_week: 'Wednesday', start_time: '09:00', end_time: '11:30', title: 'Unit 3 & 4 Deep Study', category: 'Study' },
      { day_of_week: 'Wednesday', start_time: '18:00', end_time: '18:45', title: 'Evening Walk Break', category: 'Fitness' },
      { day_of_week: 'Thursday', start_time: '09:00', end_time: '11:30', title: 'Mock Paper Solving', category: 'Study' },
      { day_of_week: 'Friday', start_time: '09:00', end_time: '11:30', title: 'Weak Topics Revision', category: 'Study' },
      { day_of_week: 'Saturday', start_time: '10:00', end_time: '12:30', title: 'Full Syllabus Quick Review', category: 'Study' },
      { day_of_week: 'Sunday', start_time: '11:00', end_time: '12:00', title: 'Rest & Light Recap', category: 'Rest' }
    ],
    goals: [
      { title: 'Complete Revision Units', target_count: 2 },
      { title: 'Solve Previous Year Papers', target_count: 2 },
      { title: 'Focus Timer Blocks', target_count: 4 }
    ]
  },
  {
    id: 'fitness-wellness',
    name: 'Fitness & Routine',
    badge: 'Fitness',
    tagline: 'Daily home workout schedule, meals, and evening walks.',
    slots: [
      { day_of_week: 'Monday', start_time: '07:00', end_time: '07:45', title: 'Morning Walk & Stretching', category: 'Fitness' },
      { day_of_week: 'Monday', start_time: '18:00', end_time: '19:00', title: 'Upper Body Workout', category: 'Fitness' },
      { day_of_week: 'Tuesday', start_time: '07:00', end_time: '07:45', title: 'Brisk Walk', category: 'Fitness' },
      { day_of_week: 'Wednesday', start_time: '18:00', end_time: '19:00', title: 'Core & Cardio Session', category: 'Fitness' },
      { day_of_week: 'Thursday', start_time: '07:00', end_time: '07:45', title: 'Morning Walk', category: 'Fitness' },
      { day_of_week: 'Friday', start_time: '18:00', end_time: '19:00', title: 'Lower Body & Mobility', category: 'Fitness' },
      { day_of_week: 'Saturday', start_time: '08:00', end_time: '09:00', title: 'Outdoor Walk & Yoga', category: 'Fitness' },
      { day_of_week: 'Sunday', start_time: '10:00', end_time: '11:00', title: 'Active Recovery & Rest', category: 'Rest' }
    ],
    goals: [
      { title: '45-Minute Daily Walk', target_count: 1 },
      { title: 'Drink Water (Glasses)', target_count: 8 },
      { title: 'Post-Meal Walk', target_count: 2 }
    ]
  },
  {
    id: 'balanced-daily',
    name: 'Balanced Daily',
    badge: 'Daily',
    tagline: 'Simple mix of study hours, coding practice, and evening walk.',
    slots: [
      { day_of_week: 'Monday', start_time: '09:30', end_time: '11:30', title: 'Core Subject Study', category: 'Study' },
      { day_of_week: 'Monday', start_time: '17:00', end_time: '18:00', title: 'Coding Practice', category: 'Coding' },
      { day_of_week: 'Tuesday', start_time: '09:30', end_time: '11:30', title: 'Assignments & Notes', category: 'Study' },
      { day_of_week: 'Wednesday', start_time: '17:00', end_time: '18:00', title: 'Project Building', category: 'Coding' },
      { day_of_week: 'Thursday', start_time: '18:00', end_time: '18:45', title: 'Evening Walk', category: 'Fitness' },
      { day_of_week: 'Friday', start_time: '10:00', end_time: '12:00', title: 'Weekly Revision', category: 'Study' },
      { day_of_week: 'Saturday', start_time: '15:00', end_time: '16:30', title: 'Personal Reading', category: 'Personal' },
      { day_of_week: 'Sunday', start_time: '11:00', end_time: '12:00', title: 'Weekly Planning', category: 'Rest' }
    ],
    goals: [
      { title: 'Study Focus Sessions', target_count: 3 },
      { title: 'Daily Walk', target_count: 1 },
      { title: 'Read Technical Notes', target_count: 1 }
    ]
  }
];

module.exports = { STARTER_PRESETS };
