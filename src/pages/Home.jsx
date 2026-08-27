import React from 'react';
import Header from '../components/common/Header';
import Footer from '../components/common/Footer';
import HeroSection from '../components/home/HeroSection';
import FeaturedTeachersSection from '../components/home/FeaturedTeachersSection';
import SchoolTuitionSection from '../components/home/SchoolTuitionSection';
import AcademicSubjectsSection from '../components/home/AcademicSubjectsSection';
import ITCoursesSection from '../components/home/ITCoursesSection';
import ExamCoachingSection from '../components/home/ExamCoachingSection';
import ExploreLanguagesSection from '../components/home/ExploreLanguagesSection';
import ExploreHobbiesSection from '../components/home/ExploreHobbiesSection';
import TopPerformingAcademySection from '../components/home/TopPerformingAcademySection';
import ExploreSportsAcademySection from '../components/home/ExploreSportsAcademySection';
import BecomeTutorCTASection from '../components/home/BecomeTutorCTASection';
import HowItWorksSection from '../components/home/HowItWorksSection';
import StudentReviewsSection from '../components/home/StudentReviewsSection';
import DirectorySection from '../components/home/DirectorySection';
import AnimatedSection from '../components/common/AnimatedSection';

export default function Home() {
  return (
    <>
      <Header />
      <HeroSection />
      
      <AnimatedSection delay={0.1}>
        <FeaturedTeachersSection />
      </AnimatedSection>
      
      <AnimatedSection delay={0.1}>
        <SchoolTuitionSection />
      </AnimatedSection>
      
      <AnimatedSection delay={0.1}>
        <AcademicSubjectsSection />
      </AnimatedSection>
      
      <AnimatedSection delay={0.1}>
        <ExploreLanguagesSection />
      </AnimatedSection>
      
      <AnimatedSection delay={0.1}>
        <ExploreHobbiesSection />
      </AnimatedSection>
      
      <AnimatedSection delay={0.1}>
        <ITCoursesSection />
      </AnimatedSection>
      
      <AnimatedSection delay={0.1}>
        <ExamCoachingSection />
      </AnimatedSection>
      
      <AnimatedSection delay={0.1}>
        <ExploreSportsAcademySection />
      </AnimatedSection>
      
      <AnimatedSection delay={0.1}>
        <TopPerformingAcademySection />
      </AnimatedSection>
      
      <AnimatedSection delay={0.1}>
        <HowItWorksSection />
      </AnimatedSection>
      
      <AnimatedSection delay={0.1}>
        <BecomeTutorCTASection />
      </AnimatedSection>
      
      <AnimatedSection delay={0.1}>
        <StudentReviewsSection />
      </AnimatedSection>
      
      <AnimatedSection delay={0.1}>
        <DirectorySection />
      </AnimatedSection>
      
      <Footer />
    </>
  );
}
