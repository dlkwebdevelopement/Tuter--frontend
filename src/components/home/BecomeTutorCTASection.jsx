import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MOCK_TEACHERS } from '../../data/mockTeachers';

const DEFAULT_IMAGES = [
    "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&q=80&w=300",
    "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=300",
    "https://images.unsplash.com/photo-1558222218-b7b54eede3f3?auto=format&fit=crop&q=80&w=300",
    "https://images.unsplash.com/photo-1580894732444-8ecded7900cd?auto=format&fit=crop&q=80&w=300",
    "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=300"
];

const getTutorPhoto = (user, fallbackIndex = 0) => {
  if (!user) return DEFAULT_IMAGES[fallbackIndex % DEFAULT_IMAGES.length];
  
  const photo = user.profile?.photo || user.photo || user.avatar || user.image || user.profilePicture;
  if (photo) {
    if (photo.startsWith('http')) return photo;
    if (photo.startsWith('/')) return `http://localhost:5500${photo}`;
    return `http://localhost:5500/${photo}`;
  }

  if (user.name) {
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=276738&color=fff&size=300`;
  }

  return DEFAULT_IMAGES[fallbackIndex % DEFAULT_IMAGES.length];
};

const BecomeTutorCTASection = () => {
  const [tutorImages, setTutorImages] = useState(DEFAULT_IMAGES);

  useEffect(() => {
    const fetchLatestTutors = async () => {
      try {
        const res = await fetch('http://localhost:5500/api/public/teachers');
        const data = await res.json();
        
        let teacherList = [];
        if (data.success && Array.isArray(data.data) && data.data.length > 0) {
          teacherList = data.data;
        } else if (Array.isArray(data) && data.length > 0) {
          teacherList = data;
        }

        if (teacherList.length > 0) {
          // Sort by newest registered tutors
          const sorted = [...teacherList].sort((a, b) => new Date(b.createdAt || b.updatedAt || 0) - new Date(a.createdAt || a.updatedAt || 0));
          
          const images = sorted.slice(0, 5).map((user, idx) => getTutorPhoto(user, idx));

          while (images.length < 5) {
            images.push(DEFAULT_IMAGES[images.length % DEFAULT_IMAGES.length]);
          }

          setTutorImages(images);
        } else if (MOCK_TEACHERS && MOCK_TEACHERS.length > 0) {
          const mockImgs = MOCK_TEACHERS.slice(0, 5).map((t, idx) => t.image || DEFAULT_IMAGES[idx]);
          while (mockImgs.length < 5) {
            mockImgs.push(DEFAULT_IMAGES[mockImgs.length % DEFAULT_IMAGES.length]);
          }
          setTutorImages(mockImgs);
        }
      } catch (err) {
        if (MOCK_TEACHERS && MOCK_TEACHERS.length > 0) {
          const mockImgs = MOCK_TEACHERS.slice(0, 5).map((t, idx) => t.image || DEFAULT_IMAGES[idx]);
          while (mockImgs.length < 5) {
            mockImgs.push(DEFAULT_IMAGES[mockImgs.length % DEFAULT_IMAGES.length]);
          }
          setTutorImages(mockImgs);
        }
      }
    };

    fetchLatestTutors();
  }, []);

  return (
    <section id="become-tutor" className="relative py-8 lg:py-10 bg-[#eef5fc]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex flex-col lg:flex-row items-center justify-center gap-4 lg:gap-8 relative z-10">
                
                {/*  Text Content (Left)  */}
                <div className="lg:w-1/2 max-w-xl text-center lg:text-left">
                    <h2 className="text-[32px] sm:text-[40px] lg:text-[48px] font-bold text-slate-700 leading-[1.1] tracking-tight mb-3">
                        Looking to teach?
                    </h2>
                    <p className="text-[16px] sm:text-[18px] text-slate-500 mb-6 leading-relaxed">
                        Join UrbanPro and connect with more than 55 Lakh students on the platform. Create a strong profile and grow your network.
                    </p>
                    <Link to="/tutor-join" className="inline-flex items-center justify-center h-[44px] sm:h-[48px] px-8 sm:px-10 rounded shadow-sm shadow-[#276738]/20 bg-[#276738] text-white font-medium text-[15px] hover:bg-[#1e522a] transition-colors duration-300">
                        Signup as a Tutor
                    </Link>
                </div>

                {/*  Image Collage (Right)  */}
                <div className="lg:w-1/2 flex justify-center lg:justify-end relative">
                    <div className="relative w-[300px] h-[300px] sm:w-[380px] sm:h-[380px] flex-shrink-0">
                        {/*  Center large  */}
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[160px] h-[160px] sm:w-[220px] sm:h-[220px] rounded-full border-4 border-white overflow-hidden shadow-xl z-20 hover:scale-105 transition-transform duration-300">
                            <img 
                              src={tutorImages[0]} 
                              alt="Latest Joined Tutor" 
                              className="w-full h-full object-cover" 
                              onError={(e) => { e.target.onerror = null; e.target.src = DEFAULT_IMAGES[0]; }}
                            />
                        </div>
                        {/*  Top Left  */}
                        <div className="absolute top-[5%] left-[5%] sm:top-[2%] sm:left-[8%] w-[100px] h-[100px] sm:w-[130px] sm:h-[130px] rounded-full border-4 border-white overflow-hidden shadow-lg z-10 hover:scale-105 transition-transform duration-300">
                            <img 
                              src={tutorImages[1]} 
                              alt="Latest Joined Tutor" 
                              className="w-full h-full object-cover" 
                              onError={(e) => { e.target.onerror = null; e.target.src = DEFAULT_IMAGES[1]; }}
                            />
                        </div>
                        {/*  Bottom Left  */}
                        <div className="absolute bottom-[10%] left-[-5%] sm:bottom-[15%] sm:left-[0%] w-[110px] h-[110px] sm:w-[150px] sm:h-[150px] rounded-full border-4 border-white overflow-hidden shadow-lg z-30 hover:scale-105 transition-transform duration-300">
                            <img 
                              src={tutorImages[2]} 
                              alt="Latest Joined Tutor" 
                              className="w-full h-full object-cover" 
                              onError={(e) => { e.target.onerror = null; e.target.src = DEFAULT_IMAGES[2]; }}
                            />
                        </div>
                        {/*  Top Right  */}
                        <div className="absolute top-[10%] right-[0%] sm:top-[10%] sm:right-[5%] w-[120px] h-[120px] sm:w-[160px] sm:h-[160px] rounded-full border-4 border-white overflow-hidden shadow-lg z-10 hover:scale-105 transition-transform duration-300">
                            <img 
                              src={tutorImages[3]} 
                              alt="Latest Joined Tutor" 
                              className="w-full h-full object-cover" 
                              onError={(e) => { e.target.onerror = null; e.target.src = DEFAULT_IMAGES[3]; }}
                            />
                        </div>
                        {/*  Bottom Right  */}
                        <div className="absolute bottom-[5%] right-[5%] sm:bottom-[5%] sm:right-[15%] w-[90px] h-[90px] sm:w-[120px] sm:h-[120px] rounded-full border-4 border-white overflow-hidden shadow-lg z-20 hover:scale-105 transition-transform duration-300">
                            <img 
                              src={tutorImages[4]} 
                              alt="Latest Joined Tutor" 
                              className="w-full h-full object-cover" 
                              onError={(e) => { e.target.onerror = null; e.target.src = DEFAULT_IMAGES[4]; }}
                            />
                        </div>
                    </div>
                </div>
                
            </div>
        </div>
    </section>
  );
};

export default BecomeTutorCTASection;
