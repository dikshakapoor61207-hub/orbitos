const STARTER_PRESETS = [
  {
    id: 'engineering-dsa',
    name: 'Engineering & DSA',
    tagline: 'Weekly college lectures, labs, and daily Java DSA practice.',
    badge: 'College',
    color: '#4f46e5',
    slots: [
      { day_of_week: 'Monday', start_time: '09:00', end_time: '12:00', title: 'Data Structures & COA Lectures', category: 'Study' },
      { day_of_week: 'Monday', start_time: '13:00', end_time: '14:00', title: 'Lunch Break', category: 'Rest' },
      { day_of_week: 'Monday', start_time: '16:30', end_time: '18:00', title: 'Java DSA Practice', category: 'Coding' },
      { day_of_week: 'Tuesday', start_time: '09:00', end_time: '12:00', title: 'Discrete Mathematics & Lectures', category: 'Study' },
      { day_of_week: 'Tuesday', start_time: '17:00', end_time: '18:30', title: 'Web Development Project', category: 'Coding' },
      { day_of_week: 'Wednesday', start_time: '09:00', end_time: '12:00', title: 'Java Lab & Practicals', category: 'Study' },
      { day_of_week: 'Wednesday', start_time: '16:30', end_time: '18:00', title: 'DSA Problem Solving', category: 'Coding' },
      { day_of_week: 'Thursday', start_time: '09:00', end_time: '12:00', title: 'College Lectures', category: 'Study' },
      { day_of_week: 'Thursday', start_time: '18:00', end_time: '19:00', title: 'Evening Walk & Workout', category: 'Fitness' },
      { day_of_week: 'Friday', start_time: '09:00', end_time: '12:00', title: 'Labs & Assignment Review', category: 'Study' },
      { day_of_week: 'Friday', start_time: '17:00', end_time: '18:30', title: 'Weekly DSA Revision', category: 'Coding' },
      { day_of_week: 'Saturday', start_time: '10:30', end_time: '12:30', title: 'Practice Questions & Notes', category: 'Coding' },
      { day_of_week: 'Sunday', start_time: '11:00', end_time: '12:00', title: 'Plan Next Week', category: 'Rest' }
    ],
    goals: [
      { title: 'Solve Daily DSA Problems', target_count: 3, completed_count: 1 },
      { title: 'Complete Study Timer Sessions', target_count: 4, completed_count: 2 },
      { title: 'Revise Class Notes', target_count: 1, completed_count: 0 },
      { title: 'Drink Water (Glasses)', target_count: 8, completed_count: 4 }
    ]
  },
  {
    id: 'exam-crunch',
    name: 'Exam Preparation',
    tagline: 'Focused revision blocks, PYQs, and short breaks for semester exams.',
    badge: 'Exams',
    color: '#d97706',
    slots: [
      { day_of_week: 'Monday', start_time: '08:30', end_time: '10:30', title: 'Unit 1 & 2 Revision', category: 'Study' },
      { day_of_week: 'Monday', start_time: '11:00', end_time: '13:00', title: 'Previous Year Questions', category: 'Study' },
      { day_of_week: 'Monday', start_time: '16:00', end_time: '18:00', title: 'Important Formulas & Diagrams', category: 'Study' },
      { day_of_week: 'Monday', start_time: '18:00', end_time: '18:30', title: 'Evening Walk', category: 'Rest' },
      { day_of_week: 'Tuesday', start_time: '08:30', end_time: '11:00', title: 'Unit 3 & 4 Numericals', category: 'Study' },
      { day_of_week: 'Tuesday', start_time: '15:00', end_time: '17:30', title: 'Practice Mock Paper', category: 'Study' },
      { day_of_week: 'Wednesday', start_time: '09:00', end_time: '12:00', title: 'Weak Topics Revision', category: 'Study' },
      { day_of_week: 'Thursday', start_time: '09:00', end_time: '12:00', title: 'Full Syllabus Practice', category: 'Study' },
      { day_of_week: 'Friday', start_time: '10:00', end_time: '12:30', title: 'Quick Notes Review', category: 'Study' },
      { day_of_week: 'Saturday', start_time: '10:00', end_time: '11:30', title: 'Light Revision', category: 'Rest' }
    ],
    goals: [
      { title: 'Finish Revision Units', target_count: 3, completed_count: 0 },
      { title: 'Solve Previous Year Papers', target_count: 2, completed_count: 0 },
      { title: 'Take Breathing Breaks', target_count: 2, completed_count: 0 }
    ]
  },
  {
    id: 'fitness-discipline',
    name: 'Fitness & Routine',
    tagline: 'Daily home workout schedule, meals, and evening walks.',
    badge: 'Fitness',
    color: '#059669',
    slots: [
      { day_of_week: 'Monday', start_time: '06:30', end_time: '07:30', title: 'Workout (Push Day)', category: 'Fitness' },
      { day_of_week: 'Monday', start_time: '08:00', end_time: '08:30', title: 'Breakfast & Hydration', category: 'Rest' },
      { day_of_week: 'Tuesday', start_time: '06:30', end_time: '07:30', title: 'Workout (Pull Day)', category: 'Fitness' },
      { day_of_week: 'Wednesday', start_time: '06:30', end_time: '07:15', title: 'Morning Walk & Stretching', category: 'Fitness' },
      { day_of_week: 'Thursday', start_time: '06:30', end_time: '07:30', title: 'Workout (Legs & Core)', category: 'Fitness' },
      { day_of_week: 'Friday', start_time: '06:30', end_time: '07:30', title: 'Full Body Workout', category: 'Fitness' },
      { day_of_week: 'Saturday', start_time: '07:30', end_time: '08:30', title: 'Outdoor Walk', category: 'Fitness' },
      { day_of_week: 'Sunday', start_time: '21:30', end_time: '22:00', title: 'Light Stretching', category: 'Rest' }
    ],
    goals: [
      { title: 'Complete Daily Workout', target_count: 1, completed_count: 0 },
      { title: 'Protein Meals', target_count: 3, completed_count: 0 },
      { title: 'Drink Water (Glasses)', target_count: 10, completed_count: 0 }
    ]
  },
  {
    id: 'balanced-daily',
    name: 'Balanced Daily',
    tagline: 'Simple mix of study hours, coding practice, and evening walk.',
    badge: 'Daily',
    color: '#db2777',
    slots: [
      { day_of_week: 'Monday', start_time: '09:00', end_time: '12:00', title: 'Study / College Work', category: 'Study' },
      { day_of_week: 'Monday', start_time: '14:30', end_time: '16:30', title: 'Coding & Project Work', category: 'Coding' },
      { day_of_week: 'Monday', start_time: '18:00', end_time: '18:45', title: 'Evening Walk', category: 'Fitness' },
      { day_of_week: 'Tuesday', start_time: '09:00', end_time: '12:00', title: 'Study / College Work', category: 'Study' },
      { day_of_week: 'Wednesday', start_time: '09:00', end_time: '12:00', title: 'Subject Revision', category: 'Study' },
      { day_of_week: 'Thursday', start_time: '14:30', end_time: '16:30', title: 'Practice Coding', category: 'Coding' },
      { day_of_week: 'Friday', start_time: '16:00', end_time: '17:00', title: 'Weekly Notes Cleanup', category: 'Rest' },
      { day_of_week: 'Saturday', start_time: '11:00', end_time: '12:30', title: 'Reading & Hobby Time', category: 'Rest' }
    ],
    goals: [
      { title: 'Focus Sessions (25m)', target_count: 4, completed_count: 0 },
      { title: 'Read 15 Pages', target_count: 1, completed_count: 0 },
      { title: 'Evening Walk', target_count: 1, completed_count: 0 }
    ]
  }
];

module.exports = { STARTER_PRESETS };
