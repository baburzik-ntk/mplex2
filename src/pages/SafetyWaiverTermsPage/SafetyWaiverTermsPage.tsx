import React from 'react';
import { PageType } from '../../types';
import styles from './SafetyWaiverTermsPage.module.css';

interface SafetyWaiverTermsPageProps {
  setCurrentPage: (page: PageType) => void;
}

const SafetyWaiverTermsPage: React.FC<SafetyWaiverTermsPageProps> = ({ setCurrentPage }) => {
  return (
    <div>
      <section className={styles.infoSection}>
        <div className={styles.infoContainer}>
          <div style={{ marginBottom: '32px' }}>
            <button className={styles.backButton} onClick={() => setCurrentPage('auth')}>
              ← Back to Registration
            </button>
          </div>
          
          <h1 className={styles.pageTitle}>Safety Waiver & Terms of Service</h1>
          <p className={styles.subtitle}>Machine.Complex Robot Programming Battle Arena</p>
          <p className={styles.effectiveDate}>Effective Date: January 1, 2025</p>

          {/* Safety Waiver */}
          <div className={styles.section}>
            <h2 className={`${styles.sectionTitle} text-orange`}>1. SAFETY WAIVER AND RELEASE OF LIABILITY</h2>
            
            <div className={styles.subsection}>
              <h3 className={styles.subsectionTitle}>1.1 Acknowledgment of Risks</h3>
              <p className={styles.text}>
                I acknowledge that participation in Machine.Complex robot programming activities involves inherent risks, including but not limited to:
              </p>
              <ul className={styles.list}>
                <li><strong>Projectile Impact:</strong> Being struck by foam projectiles or other approved ammunition fired from robotic systems</li>
                <li><strong>Equipment Malfunction:</strong> Robot mechanical failures, electrical shorts, programming errors, or unexpected robot behavior</li>
                <li><strong>Physical Injury:</strong> Cuts, bruises, sprains, or other injuries from robot collisions, falls, or contact with moving parts</li>
                <li><strong>Arena Hazards:</strong> Slips, trips, falls within the arena environment, or contact with barriers and obstacles</li>
                <li><strong>Noise Exposure:</strong> Loud sounds from motors, impacts, and arena equipment</li>
                <li><strong>Eye and Face Injury:</strong> Impact to unprotected areas despite safety equipment requirements</li>
                <li><strong>Allergic Reactions:</strong> Contact with materials, lubricants, or cleaning agents used in robot maintenance</li>
              </ul>
            </div>

            <div className={styles.subsection}>
              <h3 className={styles.subsectionTitle}>1.2 Assumption of Risk</h3>
              <p className={styles.text}>
                <strong>Assumption of Risk:</strong> Robotics involves inherent risks due to the nature of the activity, including the possibility of serious injury or death from robot weapons, flying debris, or other hazards. I voluntarily assume all risks associated with participation, including those risks that may arise from the negligence or carelessness of other participants, spectators, or facility staff. I understand that no amount of care, caution, instruction, or expertise can eliminate the inherent risks involved.
              </p>
            </div>

            <div className={styles.subsection}>
              <h3 className={styles.subsectionTitle}>1.3 Release and Hold Harmless</h3>
              <p className={styles.text}>
                <strong>Liability Release:</strong> The waiver releases the event organizers, sponsors, and associated parties from liability for injuries or damages that may occur during the competition. I hereby release, discharge, and hold harmless Machine.Complex, its owners, operators, employees, volunteers, sponsors, and facility providers from any and all claims, demands, or causes of action arising from my participation, including but not limited to personal injury, property damage, or wrongful death, whether caused by negligence or otherwise.
              </p>
            </div>

            <div className={styles.subsection}>
              <h3 className={styles.subsectionTitle}>1.4 Safety Equipment Compliance</h3>
              <p className={styles.text}>
                <strong>Safety Compliance:</strong> By signing the waiver, you agree to comply with the event's rules and safety regulations, including using safety equipment and proper handling of robots.
              </p>
            </div>

            <div className={styles.subsection}>
              <h3 className={styles.subsectionTitle}>1.5 Medical Condition Disclosure</h3>
              <p className={styles.text}>
                I certify that I am in good physical condition and have no medical conditions that would prevent safe participation. I agree to immediately notify staff of any medical emergency or injury sustained during participation.
              </p>
            </div>
          </div>

          {/* Data Collection and Privacy */}
          <div className={styles.section}>
            <h2 className={`${styles.sectionTitle} text-blue`}>2. DATA COLLECTION AND PRIVACY POLICY</h2>
            
            <div className={styles.subsection}>
              <h3 className={styles.subsectionTitle}>2.1 Gameplay Data Collection</h3>
              <p className={styles.text}>
                By participating in Machine.Complex activities, you consent to the collection and use of the following data:
              </p>
              <ul className={styles.list}>
                <li><strong>Performance Metrics:</strong> Win/loss records, reaction times, accuracy statistics, strategic decisions, and skill progression</li>
                <li><strong>Robot Telemetry:</strong> Movement patterns, command sequences, programming code submissions, and robot performance data</li>
                <li><strong>Audio/Video Recording:</strong> Match footage, voice commands, participant reactions, and promotional content</li>
                <li><strong>Session Data:</strong> Login times, session duration, equipment usage, and facility access patterns</li>
              </ul>
            </div>

            <div className={styles.subsection}>
              <h3 className={styles.subsectionTitle}>2.2 Data Usage</h3>
              <p className={styles.text}>
                Collected data may be used for:
              </p>
              <ul className={styles.list}>
                <li>Improving gameplay experience and robot performance</li>
                <li>Creating leaderboards, statistics, and competitive rankings</li>
                <li>Developing AI opponents and balancing game mechanics</li>
                <li>Research and development of robotic systems and programming interfaces</li>
                <li>Marketing and promotional materials (with additional consent for identifiable content)</li>
                <li>Academic research in robotics, human-computer interaction, and competitive gaming</li>
                <li>Fraud prevention and maintaining fair play standards</li>
              </ul>
            </div>

            <div className={styles.subsection}>
              <h3 className={styles.subsectionTitle}>2.3 Data Sharing</h3>
              <p className={styles.text}>
                We may share anonymized, aggregated data with research institutions, technology partners, and industry organizations. Personal identifiable information will not be sold to third parties. We may share data with law enforcement if required by legal process.
              </p>
            </div>

            <div className={styles.subsection}>
              <h3 className={styles.subsectionTitle}>2.4 Data Retention</h3>
              <p className={styles.text}>
                Gameplay data will be retained for up to 7 years to maintain historical rankings and research value. Personal information will be deleted upon account closure request, except where retention is required by law.
              </p>
            </div>

            <div className={styles.subsection}>
              <h3 className={styles.subsectionTitle}>2.5 Data Rights</h3>
              <p className={styles.text}>
                You have the right to request access to your data, correction of inaccurate data, and deletion of your personal information (subject to legal and operational requirements). Contact support@mplex.io for data requests.
              </p>
            </div>
          </div>

          {/* Terms of Service */}
          <div className={styles.section}>
            <h2 className={`${styles.sectionTitle} text-green`}>3. TERMS OF SERVICE</h2>
            
            <div className={styles.subsection}>
              <h3 className={styles.subsectionTitle}>3.1 Facility Rules</h3>
              <ul className={styles.list}>
                <li>Follow all posted safety rules and staff instructions</li>
                <li>No outside food, drinks, or weapons permitted</li>
                <li>Respectful behavior toward all participants and staff required</li>
                <li>No tampering with equipment or attempting to bypass safety systems</li>
                <li>Report any equipment malfunctions or safety concerns immediately</li>
              </ul>
            </div>

            <div className={styles.subsection}>
              <h3 className={styles.subsectionTitle}>3.2 Code of Conduct</h3>
              <ul className={styles.list}>
                <li>No cheating, hacking, or exploiting system vulnerabilities</li>
                <li>No harassment, discrimination, or unsportsmanlike conduct</li>
                <li>Disputes will be resolved by designated gamemaster</li>
                <li>Violations may result in disqualification and facility ban</li>
              </ul>
            </div>

            <div className={styles.subsection}>
              <h3 className={styles.subsectionTitle}>3.3 Intellectual Property</h3>
              <p className={styles.text}>
                Participants retain ownership of their programming code. Machine.Complex retains rights to gameplay footage, statistics, and derivative works created from participant data. By participating, you grant Machine.Complex a non-exclusive license to use your likeness and performance in promotional materials.
              </p>
            </div>

            <div className={styles.subsection}>
              <h3 className={styles.subsectionTitle}>3.4 Limitation of Liability</h3>
              <p className={styles.text}>
                Machine.Complex's liability is limited to the amount paid for participation fees. We are not liable for indirect, consequential, or punitive damages. Some jurisdictions do not allow limitations of liability, so these limitations may not apply to you.
              </p>
            </div>

            <div className={styles.subsection}>
              <h3 className={styles.subsectionTitle}>3.5 Modification of Terms</h3>
              <p className={styles.text}>
                These terms may be updated periodically. Continued participation constitutes acceptance of modified terms. Significant changes will be communicated via email and posted on our website 30 days prior to implementation.
              </p>
            </div>
          </div>

          {/* Minor Participation */}
          <div className={styles.section}>
            <h2 className={`${styles.sectionTitle} text-red`}>4. MINOR PARTICIPATION</h2>
            
            <div className={styles.subsection}>
              <h3 className={styles.subsectionTitle}>4.1 Parental Consent</h3>
              <p className={styles.text}>
                Participants under 18 years of age must have this waiver signed by a parent or legal guardian. The parent/guardian agrees to all terms and assumes responsibility for the minor's compliance with facility rules.
              </p>
            </div>

            <div className={styles.subsection}>
              <h3 className={styles.subsectionTitle}>4.2 Supervision Requirements</h3>
              <p className={styles.text}>
                Participants ages 10-13 must be accompanied by a parent/guardian during all activities. Participants ages 14-17 may participate independently with proper registration and emergency contact information.
              </p>
            </div>

            <div className={styles.subsection}>
              <h3 className={styles.subsectionTitle}>4.3 COPPA Compliance</h3>
              <p className={styles.text}>
                For participants under 13, we comply with the Children's Online Privacy Protection Act (COPPA). Limited data collection occurs only with verifiable parental consent, and parents may review, modify, or delete their child's information at any time.
              </p>
            </div>
          </div>

          {/* Agreement */}
          <div className={styles.agreement}>
            <h2 className={styles.agreementTitle}>ACKNOWLEDGMENT AND AGREEMENT</h2>
            <p className={styles.text}>
              I have read and understand this Safety Waiver and Terms of Service. I acknowledge that I am signing this agreement freely and voluntarily, and that no one has made any oral representations, statements, or inducements apart from those contained in this document.
            </p>
            <p className={styles.text}>
              <strong>By checking the agreement box during registration, I acknowledge that I have read, understood, and agree to be bound by all terms set forth in this document.</strong>
            </p>
            
            <div className={styles.signature}>
              <p><strong>For questions regarding this agreement, contact:</strong></p>
              <p>Machine.Complex</p>
              <p>Email: support@mplex.io</p>
            </div>
          </div>

          <div style={{ textAlign: 'center', marginTop: '32px' }}>
            <button 
              className={`${styles.ctaButton} ${styles.ctaOrange}`} 
              onClick={() => setCurrentPage('auth')}
            >
              RETURN TO REGISTRATION
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default SafetyWaiverTermsPage;