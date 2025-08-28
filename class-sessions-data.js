// Class sessions data for your robotics academy
// Based on the schedule: Tue(workshop), Wed(7-9), Thu(10-12), Fri(13-17), Sat(7-9,13-17), Sun(10-12)

const classSessions = [
  // WEEKDAY SESSIONS
  {
    classType: "foundations",
    title: "Micro:bit Robotics Foundations",
    dayOfWeek: "Wednesday",
    timeStart: "16:30",
    timeEnd: "18:30", 
    timeSlot: "4:30 PM - 6:30 PM",
    startDate: "2025-09-03", // First Wednesday of September
    endDate: "2025-09-24",   // 4 weeks later
    maxStudents: 10,
    price: 20000, // $200 in cents
    status: "open",
    currentEnrollments: 0,
    description: "Perfect first robotics experience for ages 7-9. Visual programming with Micro:bit."
  },
  {
    classType: "engineering", 
    title: "Arduino Engineering Workshop",
    dayOfWeek: "thursday",
    timeStart: "17:00",
    timeEnd: "19:00",
    timeSlot: "5:00 PM - 7:00 PM", 
    startDate: "2025-09-04", // First Thursday of September
    endDate: "2025-09-25",   // 4 weeks later
    maxStudents: 10,
    price: 20000, // $200 in cents
    status: "open",
    currentEnrollments: 0,
    description: "Real engineering experience for ages 10-12. Build robots from Arduino components."
  },
  {
    classType: "advanced",
    title: "ROS & Python Robotics Lab", 
    dayOfWeek: "friday",
    timeStart: "18:00",
    timeEnd: "20:30",
    timeSlot: "6:00 PM - 8:30 PM",
    startDate: "2025-09-05", // First Friday of September
    endDate: "2025-09-26",   // 4 weeks later
    maxStudents: 8,
    price: 20000, // $200 in cents
    status: "open", 
    currentEnrollments: 0,
    description: "Professional-level robotics for ages 13-17. Industry-standard ROS and Python."
  },

  // WEEKEND SESSIONS
  {
    classType: "foundations",
    title: "Micro:bit Robotics Foundations (Weekend)",
    dayOfWeek: "saturday",
    timeStart: "10:00", 
    timeEnd: "12:00",
    timeSlot: "10:00 AM - 12:00 PM",
    startDate: "2025-09-06", // First Saturday of September
    endDate: "2025-09-27",   // 4 weeks later
    maxStudents: 10,
    price: 20000, // $200 in cents
    status: "open",
    currentEnrollments: 0,
    description: "Weekend option for ages 7-9. Same great content, family-friendly timing."
  },
  {
    classType: "advanced", 
    title: "ROS & Python Robotics Lab (Weekend)",
    dayOfWeek: "saturday",
    timeStart: "14:00",
    timeEnd: "17:00", 
    timeSlot: "2:00 PM - 5:00 PM",
    startDate: "2025-09-06", // First Saturday of September
    endDate: "2025-09-27",   // 4 weeks later
    maxStudents: 8,
    price: 20000, // $200 in cents
    status: "open",
    currentEnrollments: 0,
    description: "Weekend intensive for ages 13-17. Extended 3-hour sessions for deeper learning."
  },
  {
    classType: "engineering",
    title: "Arduino Engineering Workshop (Weekend)", 
    dayOfWeek: "sunday",
    timeStart: "10:00",
    timeEnd: "12:00",
    timeSlot: "10:00 AM - 12:00 PM",
    startDate: "2025-09-07", // First Sunday of September
    endDate: "2025-09-28",   // 4 weeks later
    maxStudents: 10,
    price: 20000, // $200 in cents
    status: "open",
    currentEnrollments: 0,
    description: "Sunday morning engineering for ages 10-12. Perfect for busy families."
  },

  // OCTOBER CYCLE
  {
    classType: "foundations",
    title: "Micro:bit Robotics Foundations - October",
    dayOfWeek: "Wednesday",
    timeStart: "16:30",
    timeEnd: "18:30",
    timeSlot: "4:30 PM - 6:30 PM", 
    startDate: "2025-10-01",
    endDate: "2025-10-22",
    maxStudents: 10,
    price: 20000,
    status: "open",
    currentEnrollments: 0,
    description: "October cycle for ages 7-9. Visual programming with Micro:bit."
  },
  {
    classType: "engineering",
    title: "Arduino Engineering Workshop - October",
    dayOfWeek: "thursday", 
    timeStart: "17:00",
    timeEnd: "19:00",
    timeSlot: "5:00 PM - 7:00 PM",
    startDate: "2025-10-02",
    endDate: "2025-10-23", 
    maxStudents: 10,
    price: 20000,
    status: "open",
    currentEnrollments: 0,
    description: "October cycle for ages 10-12. Arduino engineering intensive."
  },
  {
    classType: "advanced",
    title: "ROS & Python Robotics Lab - October",
    dayOfWeek: "friday",
    timeStart: "18:00", 
    timeEnd: "20:30",
    timeSlot: "6:00 PM - 8:30 PM",
    startDate: "2025-10-03",
    endDate: "2025-10-24",
    maxStudents: 8,
    price: 20000,
    status: "open",
    currentEnrollments: 0,
    description: "October cycle for ages 13-17. Professional ROS development."
  }
];

// Export for use in CLI script
module.exports = classSessions;