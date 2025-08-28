// frontend/src/pages/AcademyPage/AcademyPage.tsx - Updated with Three Age Groups
import React, { useState } from 'react';
import { PageType } from '../../types';
import styles from './AcademyPage.module.css';

interface AcademyPageProps {
  setCurrentPage: (page: PageType) => void;
  isAuthenticated?: boolean;
}

interface ClassInfo {
  id: string;
  title: string;
  ageGroup: string;
  gradient: string;
  icon: string;
  duration: string;
  price: string;
  originalPrice: string;
  savings: string;
  nextSession: string;
  spotsAvailable: string;
  platform: string;
  description: string;
  highlights: string[];
  skills: string[];
  projects: {
    title: string;
    description: string;
  }[];
}

interface CommunityProgram {
  id: string;
  title: string;
  ageGroup: string;
  gradient: string;
  icon: string;
  duration: string;
  price: string;
  schedule: string;
  description: string;
  highlights: string[];
  activities: string[];
}

const AcademyPage: React.FC<AcademyPageProps> = ({ setCurrentPage, isAuthenticated }) => {
  const [selectedClass, setSelectedClass] = useState<'foundations' | 'engineering' | 'advanced' | 'workshop' | null>(null);

  // Updated class data with three age groups
  const classes: Record<string, ClassInfo> = {
    foundations: {
      id: 'foundations',
      title: 'Micro:bit Robotics Foundations',
      ageGroup: '7-9 Years',
      gradient: 'linear-gradient(135deg, #ff6b35, #f7931e)',
      icon: '🤖',
      duration: '4 weeks intensive',
      price: '$200',
      originalPrice: '$250',
      savings: '$50',
      nextSession: 'Wednesdays, 4:30-6:30 PM OR Saturdays, 10:00 AM-12:00 PM',
      spotsAvailable: 'Rolling enrollment every 4 weeks!',
      platform: 'KEYESTUDIO Micro:bit V2 Robot Kit (yours to keep!)',
      description: 'Perfect first robotics experience! Students learn programming fundamentals through hands-on Micro:bit exploration. Visual programming makes coding accessible and fun.',
      highlights: [
        'Microsoft MakeCode visual programming',
        'Complete robot kit included (yours to keep!)',
        'Small class sizes (max 10 students)',
        'Wednesday evenings perfect for school schedule',
        'No prior experience needed',
        'Family showcase on final day',
        'Continue learning at home with your robot'
      ],
      skills: [
        'Basic programming logic',
        'Problem-solving skills',
        'Sensor understanding',
        'Creative thinking',
        'Following instructions',
        'Teamwork and collaboration'
      ],
      projects: [
        {
          title: 'Week 1: Robot Introduction',
          description: 'Unbox, assemble, and program first movements'
        },
        {
          title: 'Week 2: Interactive Features',
          description: 'LED patterns, sounds, and button controls'
        },
        {
          title: 'Week 3: Sensor Programming',
          description: 'Obstacle detection and line following basics'
        },
        {
          title: 'Week 4: Final Challenge',
          description: 'Design custom project and family showcase'
        }
      ]
    },
    engineering: {
      id: 'engineering',
      title: 'Arduino Engineering Workshop',
      ageGroup: '10-12 Years',
      gradient: 'linear-gradient(135deg, #0066ff, #4dabf7)',
      icon: '🚀',
      duration: '4 weeks intensive',
      price: '$200',
      originalPrice: '$250',
      savings: '$50',
      nextSession: 'Thursdays, 5:00-7:00 PM OR Sundays, 10:00 AM-12:00 PM',
      spotsAvailable: 'Rolling enrollment every 4 weeks!',
      platform: 'Smart Robot Car Kit + Arduino Uno (yours to keep!)',
      description: 'Real engineering experience! Students build robots from individual components, learning electronics, wiring, and text-based programming. Perfect bridge to advanced robotics.',
      highlights: [
        'Arduino IDE text-based programming (C++)',
        'Build robot from individual components',
        'Electronics and wiring skills',
        'Individual robot projects (yours to keep!)',
        'Tuesday timing avoids sports conflicts',
        'Competition-ready skills',
        'Professional development tools'
      ],
      skills: [
        'Text-based programming (C++)',
        'Circuit design and wiring',
        'Component integration',
        'Engineering troubleshooting',
        'Independent problem solving',
        'Technical documentation'
      ],
      projects: [
        {
          title: 'Week 1: Arduino Fundamentals',
          description: 'Programming basics, robot chassis assembly, motor connections'
        },
        {
          title: 'Week 2: Motor Control Systems',
          description: 'L298N motor drivers, precise movement programming, speed control'
        },
        {
          title: 'Week 3: Advanced Sensors',
          description: 'Ultrasonic sensors, line tracking arrays, autonomous decision making'
        },
        {
          title: 'Week 4: Competition Challenge',
          description: 'Design autonomous robot for obstacle course and line following competition'
        }
      ]
    },
    advanced: {
      id: 'advanced',
      title: 'ROS & Python Robotics Lab',
      ageGroup: '13-17 Years',
      gradient: 'linear-gradient(135deg, #8b5cf6, #06b6d4)',
      icon: '🔬',
      duration: '4 weeks intensive',
      price: '$200',
      originalPrice: '$250',
      savings: '$50',
      nextSession: 'Fridays, 6:00-8:30 PM OR Saturdays, 2:00-5:00 PM',
      spotsAvailable: 'Choose your schedule - Rolling enrollment!',
      platform: 'TurtleBot3 or Custom ROS Robot (yours to keep!)',
      description: 'Professional-level robotics development! Learn industry-standard ROS framework and Python programming. Same tools used by companies like Boston Dynamics and Tesla.',
      highlights: [
        'Industry-standard ROS framework',
        'Python programming for robotics',
        'SLAM (mapping) and navigation',
        'Computer vision basics',
        'Choice of Friday evening or Saturday afternoon',
        'Smaller classes (max 8 students)',
        'Professional development environment'
      ],
      skills: [
        'Python programming mastery',
        'ROS (Robot Operating System)',
        'SLAM and autonomous navigation',
        'Computer vision fundamentals',
        'Professional software development',
        'Research and documentation skills'
      ],
      projects: [
        {
          title: 'Week 1: ROS Environment',
          description: 'Set up development environment, Python review, first ROS nodes'
        },
        {
          title: 'Week 2: Robot Control',
          description: 'Motor control via ROS, sensor data processing, real-time feedback systems'
        },
        {
          title: 'Week 3: SLAM & Navigation',
          description: 'Mapping unknown environments, path planning, obstacle avoidance algorithms'
        },
        {
          title: 'Week 4: Capstone Project',
          description: 'Design autonomous robot system, professional presentation to industry mentors'
        }
      ]
    }
  };

  // Community workshop
  const workshop: CommunityProgram = {
    id: 'workshop',
    title: 'Open Engineering Workshop',
    ageGroup: 'All Ages (7+ with adult, 13+ independent)',
    gradient: 'linear-gradient(135deg, #10b981, #059669)',
    icon: '🔧',
    duration: 'Every Thursday',
    price: 'FREE',
    schedule: 'Tuesdays, 5:00-8:00 PM',
    description: 'Free weekly community workshop where makers of all skill levels come together to tinker, learn, and share. Whether you\'re starting your first robot or debugging advanced code, our instructors provide guidance and the community provides inspiration.',
    highlights: [
      'Completely FREE - no registration required',
      'Drop-in anytime between 5:00-8:00 PM on Tuesdays',
      'All skill levels welcome (beginners to experts)',
      'Instructors available for help and guidance',
      'Access to tools, components, and workstations',
      'Community of makers and learners',
      'Work on personal projects or try new kits'
    ],
    activities: [
      'Tinker with robotics kits and components',
      'Get help debugging your projects',
      'Try programming different platforms',
      'Learn from other community members',
      'Work on competition robot designs',
      'Explore advanced topics like AI and computer vision',
      'Build custom circuits and mechanisms'
    ]
  };

  const handleEnrollClick = (className: string) => {
    if (isAuthenticated) {
      setCurrentPage('class-selection');
    } else {
      setCurrentPage('auth');
    }
  };

  const handleLearnMoreClick = (classId: 'foundations' | 'engineering' | 'advanced' | 'workshop') => {
    setSelectedClass(selectedClass === classId ? null : classId);
  };

  return (
    <div className={styles.academyPage}>
      {/* Hero Section */}
      <section className={styles.heroSection}>
        <div className={styles.container}>
          <div className={styles.heroContent}>
            <div className={styles.heroHeader}>
              <div className={styles.labelWrapper}>
                <span className={styles.heroIcon}>🎓</span>
                <span className={styles.heroLabel}>Machine Complex Academy</span>
              </div>
              
              <h1 className={styles.heroTitle}>
                Build the Future with<br />
                Hands-On Robotics
              </h1>
              
              <p className={styles.heroDescription}>
                Empower your child with cutting-edge robotics education. From beginner-friendly 
                Micro:bit programming to professional ROS development, our classes inspire the 
                next generation of innovators.
              </p>
            </div>

            {/* Updated Special Offer */}
            <div className={styles.specialOffer}>
              <div className={styles.offerBadge}>
                <span className={styles.offerLabel}>Grand Opening Special</span>
                <span className={styles.offerSavings}>Save $50!</span>
              </div>
              
              <div className={styles.offerContent}>
                <h2 className={styles.offerTitle}>
                  4-Week Intensive: $200 <span className={styles.originalPrice}>$250</span>
                </h2>
                <p className={styles.offerDescription}>
                  Join our inaugural classes and get premium robotics education with 
                  professional-grade robot kits you take home. Build it, program it, keep it!
                </p>
                
                <div className={styles.offerActions}>
                  <button 
                    className={styles.reserveBtn}
                    onClick={() => handleEnrollClick('Special Offer')}
                  >
                    Choose Your Age Group & Schedule
                  </button>
                  <p className={styles.urgency}>
                    Plus FREE Tuesday workshops for the whole community!
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Program Overview Section */}
      <section className={styles.overviewSection}>
        <div className={styles.container}>
          <div className={styles.overviewHeader}>
            <h2 className={styles.overviewTitle}>Choose Your Path</h2>
            <p className={styles.overviewDescription}>
              Three distinct programs designed to match your child's age and experience level, 
              plus a free community workshop for ongoing learning and exploration.
            </p>
          </div>

          <div className={styles.comparisonTable}>
            <div className={styles.tableRow} style={{ gridTemplateColumns: '1fr 1fr 1fr 1fr' }}>
              <div className={styles.tableHeaderCell}>
                <strong style={{ fontSize: '1.25rem' }}>Program Features</strong>
              </div>
              <div className={styles.tableHeaderCell}>
                <strong style={{ fontSize: '1.25rem' }}>Foundations (7-9)</strong>
              </div>
              <div className={styles.tableHeaderCell}>
                <strong style={{ fontSize: '1.25rem' }}>Engineering (10-12)</strong>
              </div>
              <div className={styles.tableHeaderCell}>
                <strong style={{ fontSize: '1.25rem' }}>Advanced (13-17)</strong>
              </div>
            </div>
            
            <div className={styles.tableRow} style={{ gridTemplateColumns: '1fr 1fr 1fr 1fr' }}>
              <div className={styles.tableCell}>
                <strong>Programming Language</strong>
              </div>
              <div className={styles.tableCell}>
                <span className={styles.highlight}>Visual Blocks</span>
                <p className={styles.cellDescription}>Drag-and-drop MakeCode programming</p>
              </div>
              <div className={styles.tableCell}>
                <span className={styles.highlight}>Text-Based</span>
                <p className={styles.cellDescription}>Arduino IDE (C++ language)</p>
              </div>
              <div className={styles.tableCell}>
                <span className={styles.highlight}>Professional Python</span>
                <p className={styles.cellDescription}>ROS framework + Python</p>
              </div>
            </div>

            <div className={styles.tableRow} style={{ gridTemplateColumns: '1fr 1fr 1fr 1fr' }}>
              <div className={styles.tableCell}>
                <strong>Robot Platform</strong>
              </div>
              <div className={styles.tableCell}>
                <span className={styles.highlight}>Micro:bit V2</span>
                <p className={styles.cellDescription}>Pre-built, plug-and-play system</p>
              </div>
              <div className={styles.tableCell}>
                <span className={styles.highlight}>Arduino Uno</span>
                <p className={styles.cellDescription}>Build robot from individual components</p>
              </div>
              <div className={styles.tableCell}>
                <span className={styles.highlight}>TurtleBot3/ROS</span>
                <p className={styles.cellDescription}>Professional robotics platform</p>
              </div>
            </div>

            <div className={styles.tableRow} style={{ gridTemplateColumns: '1fr 1fr 1fr 1fr' }}>
              <div className={styles.tableCell}>
                <strong>Schedule</strong>
              </div>
              <div className={styles.tableCell}>
                <span className={styles.highlight}>Wednesdays OR Saturdays</span>
                <p className={styles.cellDescription}>Wed: 4:30-6:30 PM | Sat: 10:00 AM-12:00 PM</p>
              </div>
              <div className={styles.tableCell}>
                <span className={styles.highlight}>Thursdays OR Sundays</span>
                <p className={styles.cellDescription}>Thu: 5:00-7:00 PM | Sun: 10:00 AM-12:00 PM</p>
              </div>
              <div className={styles.tableCell}>
                <span className={styles.highlight}>Fridays OR Saturdays</span>
                <p className={styles.cellDescription}>Fri: 6:00-8:30 PM | Sat: 2:00-5:00 PM</p>
              </div>
            </div>

            <div className={styles.tableRow} style={{ gridTemplateColumns: '1fr 1fr 1fr 1fr' }}>
              <div className={styles.tableCell}>
                <strong>Duration & Price</strong>
              </div>
              <div className={styles.tableCell}>
                <span className={styles.highlight}>4 weeks - $200</span>
                <p className={styles.cellDescription}>Grand opening special (reg. $250)</p>
              </div>
              <div className={styles.tableCell}>
                <span className={styles.highlight}>4 weeks - $200</span>
                <p className={styles.cellDescription}>Grand opening special (reg. $250)</p>
              </div>
              <div className={styles.tableCell}>
                <span className={styles.highlight}>4 weeks - $200</span>
                <p className={styles.cellDescription}>Grand opening special (reg. $250)</p>
              </div>
            </div>

            <div className={styles.tableRow} style={{ gridTemplateColumns: '1fr 1fr 1fr 1fr' }}>
              <div className={styles.tableCell}>
                <strong>What You Keep</strong>
              </div>
              <div className={styles.tableCell}>
                <span className={styles.highlight}>Complete Micro:bit Robot</span>
                <p className={styles.cellDescription}>Continue learning at home</p>
              </div>
              <div className={styles.tableCell}>
                <span className={styles.highlight}>Arduino Robot Kit</span>
                <p className={styles.cellDescription}>All components and sensors</p>
              </div>
              <div className={styles.tableCell}>
                <span className={styles.highlight}>Advanced Robot Platform</span>
                <p className={styles.cellDescription}>Professional-grade system</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Classes Grid */}
      <section className={styles.classesSection}>
        <div className={styles.container}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Our Programs</h2>
            <p className={styles.sectionDescription}>
              Hands-on learning experiences that build confidence, creativity, and technical skills.
            </p>
          </div>

          <div className={styles.classesGrid}>
            {/* Regular Classes */}
            {Object.values(classes).map((classInfo) => (
              <div 
                key={classInfo.id}
                className={`${styles.classCard} ${selectedClass === classInfo.id ? styles.expanded : ''}`}
                style={{ background: classInfo.gradient }}
              >
                {/* Class Header */}
                <div className={styles.classHeader}>
                  <div className={styles.classIcon}>{classInfo.icon}</div>
                  <div className={styles.classInfo}>
                    <h3 className={styles.classTitle}>{classInfo.title}</h3>
                    <div className={styles.ageGroup}>{classInfo.ageGroup}</div>
                    <div className={styles.platform}>{classInfo.platform}</div>
                  </div>
                </div>

                {/* Class Description */}
                <div className={styles.classDescription}>
                  <p>{classInfo.description}</p>
                </div>

                {/* Class Details */}
                <div className={styles.classDetails}>
                  <div className={styles.detailsGrid}>
                    <div className={styles.detailItem}>
                      <span className={styles.detailLabel}>Duration & Price</span>
                      <span className={styles.detailValue}>{classInfo.duration} - {classInfo.price}</span>
                    </div>
                    <div className={styles.detailItem}>
                      <span className={styles.detailLabel}>Schedule</span>
                      <span className={styles.detailValue}>{classInfo.nextSession}</span>
                    </div>
                  </div>
                  
                  <div className={styles.availability}>
                    <span className={styles.availabilityText}>{classInfo.spotsAvailable}</span>
                  </div>
                </div>

                {/* Class Actions */}
                <div className={styles.classActions}>
                  <button 
                    className={styles.learnMoreBtn}
                    onClick={() => handleLearnMoreClick(classInfo.id as 'foundations' | 'engineering' | 'advanced')}
                  >
                    {selectedClass === classInfo.id ? 'Show Less' : 'Learn More'}
                  </button>
                  <button 
                    className={styles.enrollBtn}
                    onClick={() => handleEnrollClick(classInfo.title)}
                  >
                    Enroll Now
                  </button>
                </div>

                {/* Expanded Content */}
                {selectedClass === classInfo.id && (
                  <div className={styles.expandedContent}>
                    <div className={styles.contentGrid}>
                      {/* Course Highlights */}
                      <div className={styles.contentSection}>
                        <h4 className={styles.contentTitle}>Course Highlights</h4>
                        <ul className={styles.highlightsList}>
                          {classInfo.highlights.map((highlight, index) => (
                            <li key={index} className={styles.highlightItem}>
                              <span className={styles.checkmark}>✓</span>
                              <span className={styles.highlightText}>{highlight}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Skills Developed */}
                      <div className={styles.contentSection}>
                        <h4 className={styles.contentTitle}>Skills Developed</h4>
                        <div className={styles.skillsGrid}>
                          {classInfo.skills.map((skill, index) => (
                            <span key={index} className={styles.skillBadge}>
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Weekly Projects */}
                      <div className={styles.contentSection}>
                        <h4 className={styles.contentTitle}>Weekly Projects</h4>
                        <div className={styles.projectsList}>
                          {classInfo.projects.map((project, index) => (
                            <div key={index} className={styles.projectItem}>
                              <div className={styles.projectHeader}>
                                <h5 className={styles.projectTitle}>{project.title}</h5>
                              </div>
                              <p className={styles.projectDescription}>{project.description}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}

            {/* Community Workshop Card */}
            <div 
              className={`${styles.classCard} ${styles.workshopCard} ${selectedClass === 'workshop' ? styles.expanded : ''}`}
              style={{ background: workshop.gradient }}
            >
              <div className={styles.classHeader}>
                <div className={styles.classIcon}>{workshop.icon}</div>
                <div className={styles.classInfo}>
                  <h3 className={styles.classTitle}>{workshop.title}</h3>
                  <div className={styles.ageGroup}>{workshop.ageGroup}</div>
                  <div className={styles.platform}>Mixed Platforms & Open Projects</div>
                </div>
              </div>

              <div className={styles.classDescription}>
                <p>{workshop.description}</p>
              </div>

              <div className={styles.classDetails}>
                <div className={styles.detailsGrid}>
                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>When & Price</span>
                    <span className={styles.detailValue}>{workshop.duration} - {workshop.price}</span>
                  </div>
                  <div className={styles.detailItem}>
                    <span className={styles.detailLabel}>Schedule</span>
                    <span className={styles.detailValue}>{workshop.schedule}</span>
                  </div>
                </div>
                
                <div className={styles.availability}>
                  <span className={styles.availabilityText}>Drop in anytime - no registration needed!</span>
                </div>
              </div>

              <div className={styles.classActions}>
                <button 
                  className={styles.learnMoreBtn}
                  onClick={() => handleLearnMoreClick('workshop')}
                >
                  {selectedClass === 'workshop' ? 'Show Less' : 'Learn More'}
                </button>
                <button 
                  className={styles.enrollBtn}
                  style={{ background: 'rgba(255,255,255,0.2)' }}
                  onClick={() => setCurrentPage('landing')}
                >
                  Get Directions
                </button>
              </div>

              {selectedClass === 'workshop' && (
                <div className={styles.expandedContent}>
                  <div className={styles.contentGrid}>
                    <div className={styles.contentSection}>
                      <h4 className={styles.contentTitle}>What to Expect</h4>
                      <ul className={styles.highlightsList}>
                        {workshop.highlights.map((highlight, index) => (
                          <li key={index} className={styles.highlightItem}>
                            <span className={styles.checkmark}>✓</span>
                            <span className={styles.highlightText}>{highlight}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className={styles.contentSection}>
                      <h4 className={styles.contentTitle}>Activities</h4>
                      <div className={styles.skillsGrid}>
                        {workshop.activities.map((activity, index) => (
                          <span key={index} className={styles.skillBadge}>
                            {activity}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className={styles.whyChooseSection}>
        <div className={styles.container}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Why Machine Complex Academy?</h2>
            <p className={styles.sectionDescription}>
              We combine cutting-edge technology with proven educational methods to create 
              an engaging learning environment that builds both technical skills and confidence.
            </p>
          </div>

          <div className={styles.benefitsGrid}>
            <div className={styles.benefitCard}>
              <div className={styles.benefitIcon}>🎯</div>
              <h3 className={styles.benefitTitle}>Age-Appropriate Progression</h3>
              <p className={styles.benefitDescription}>
                Three distinct programs designed for different developmental stages, 
                from visual programming to professional robotics development.
              </p>
            </div>

            <div className={styles.benefitCard}>
              <div className={styles.benefitIcon}>🤝</div>
              <h3 className={styles.benefitTitle}>Small Class Sizes</h3>
              <p className={styles.benefitDescription}>
                Maximum 10 students per class (8 for advanced) ensures personalized 
                attention and meaningful peer collaboration.
              </p>
            </div>

            <div className={styles.benefitCard}>
              <div className={styles.benefitIcon}>🔧</div>
              <h3 className={styles.benefitTitle}>Keep Your Robot</h3>
              <p className={styles.benefitDescription}>
                Every student takes home their complete robot kit, continuing 
                the learning journey beyond the classroom.
              </p>
            </div>

            <div className={styles.benefitCard}>
              <div className={styles.benefitIcon}>🏆</div>
              <h3 className={styles.benefitTitle}>Community Learning</h3>
              <p className={styles.benefitDescription}>
                Free Thursday workshops create an ongoing community where 
                learners support each other and explore together.
              </p>
            </div>

            <div className={styles.benefitCard}>
              <div className={styles.benefitIcon}>📚</div>
              <h3 className={styles.benefitTitle}>Professional Tools</h3>
              <p className={styles.benefitDescription}>
                From Micro:bit to ROS, students learn with the same platforms 
                used by professional roboticists and engineers.
              </p>
            </div>

            <div className={styles.benefitCard}>
              <div className={styles.benefitIcon}>👨‍🏫</div>
              <h3 className={styles.benefitTitle}>Expert Instructors</h3>
              <p className={styles.benefitDescription}>
                Our instructors combine technical expertise with educational 
                experience, creating supportive learning environments.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className={styles.ctaSection}>
        <div className={styles.container}>
          <div className={styles.ctaContent}>
            <h2 className={styles.ctaTitle}>Ready to Start Building?</h2>
            <p className={styles.ctaDescription}>
              Join our robotics programs and give your child the tools to build, 
              program, and innovate. Choose the perfect age group and schedule for your family.
            </p>
            
            <div className={styles.ctaStats}>
              <div className={styles.statItem}>
                <span className={styles.statNumber}>3</span>
                <span className={styles.statLabel}>Age Groups</span>
              </div>
              <div className={styles.statItem}>
                <span className={styles.statNumber}>$200</span>
                <span className={styles.statLabel}>Grand Opening</span>
              </div>
              <div className={styles.statItem}>
                <span className={styles.statNumber}>FREE</span>
                <span className={styles.statLabel}>Tuesday Workshops</span>
              </div>
            </div>

            <div className={styles.ctaButtons}>
              <button 
                className={styles.primaryCta}
                onClick={() => handleEnrollClick('CTA Section')}
              >
                Choose Your Program
              </button>
              <button 
                className={styles.secondaryCta}
                onClick={() => setCurrentPage('landing')}
              >
                Visit Our Workshop
              </button>
            </div>

            <div className={styles.ctaFooter}>
              <p className={styles.ctaNote}>
                Questions? Contact us at <a href="mailto:academy@mplex.io">academy@machinecomplex.com</a>
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AcademyPage;