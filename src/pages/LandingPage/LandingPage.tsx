// frontend/src/pages/LandingPage/LandingPage.tsx
import React from 'react';
import { LandingPageProps } from '../../types';
import { TabProvider } from '../../contexts/TabContext';
import HeroSection from '../../components/HeroSection/HeroSection';
import GameOverviewSection from '../../components/GameOverviewSection/GameOverviewSection';
import PricingSection from '../../components/PricingSection/PricingSection';
import styles from './LandingPage.module.css';

const LandingPage: React.FC<LandingPageProps> = ({ setCurrentPage, showPlayerStats }) => {
  return (
    <TabProvider>
      <div className={`page active ${styles.landingPage}`}>
        <HeroSection setCurrentPage={setCurrentPage} />
        <GameOverviewSection />
        <PricingSection setCurrentPage={setCurrentPage} />
      </div>
    </TabProvider>
  );
};

export default LandingPage;