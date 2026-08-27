import React from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, MapPin, User, GraduationCap, ChevronRight, Star } from 'lucide-react';

export const CourseSearchResult = ({ item, isActive, onSelect }) => (
    <div 
        className={`flex items-center p-3 cursor-pointer rounded-xl transition-colors ${isActive ? 'bg-emerald-50' : 'hover:bg-slate-50'}`}
        onMouseDown={(e) => { e.preventDefault(); onSelect(); }}
    >
        <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 mr-4">
            <BookOpen size={20} />
        </div>
        <div className="flex-1 min-w-0">
            <div className="font-semibold text-slate-800 truncate">{item.name}</div>
            <div className="text-xs text-slate-500 truncate">Course / Subject</div>
        </div>
        <ChevronRight size={16} className="text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
    </div>
);

export const TeacherSearchResult = ({ item, isActive, onSelect }) => (
    <div 
        className={`flex items-center p-3 cursor-pointer rounded-xl transition-colors ${isActive ? 'bg-emerald-50' : 'hover:bg-slate-50'}`}
        onMouseDown={(e) => { e.preventDefault(); onSelect(); }}
    >
        <div className="w-10 h-10 rounded-full bg-slate-200 overflow-hidden shrink-0 mr-4">
            {item.profile?.photo ? (
                <img src={item.profile.photo.startsWith('http') ? item.profile.photo : `http://localhost:5500${item.profile.photo}`} alt={item.name} className="w-full h-full object-cover" />
            ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-500">
                    <User size={20} />
                </div>
            )}
        </div>
        <div className="flex-1 min-w-0">
            <div className="font-semibold text-slate-800 truncate flex items-center gap-2">
                {item.name}
                {item.profile?.rating > 0 && (
                    <span className="flex items-center text-xs font-medium text-amber-500">
                        <Star size={12} className="fill-current mr-0.5" /> {item.profile.rating}
                    </span>
                )}
            </div>
            <div className="text-xs text-slate-500 truncate">
                {item.profile?.primarySubjects || 'Tutor'} {item.profile?.city && `• ${item.profile.city}`}
            </div>
        </div>
        <ChevronRight size={16} className="text-slate-400" />
    </div>
);

export const AcademySearchResult = ({ item, isActive, onSelect }) => (
    <div 
        className={`flex items-center p-3 cursor-pointer rounded-xl transition-colors ${isActive ? 'bg-emerald-50' : 'hover:bg-slate-50'}`}
        onMouseDown={(e) => { e.preventDefault(); onSelect(); }}
    >
        <div className="w-10 h-10 rounded-xl bg-slate-200 overflow-hidden shrink-0 mr-4 flex items-center justify-center text-slate-500">
            {item.profile?.photo ? (
                <img src={item.profile.photo.startsWith('http') ? item.profile.photo : `http://localhost:5500${item.profile.photo}`} alt={item.name} className="w-full h-full object-cover" />
            ) : (
                <GraduationCap size={20} />
            )}
        </div>
        <div className="flex-1 min-w-0">
            <div className="font-semibold text-slate-800 truncate flex items-center gap-2">
                {item.name}
                {item.profile?.rating > 0 && (
                    <span className="flex items-center text-xs font-medium text-amber-500">
                        <Star size={12} className="fill-current mr-0.5" /> {item.profile.rating}
                    </span>
                )}
            </div>
            <div className="text-xs text-slate-500 truncate">
                {item.profile?.academyType || 'Academy'} {item.profile?.city && `• ${item.profile.city}`}
            </div>
        </div>
        <ChevronRight size={16} className="text-slate-400" />
    </div>
);

export const LocationSearchResult = ({ item, isActive, onSelect }) => (
    <div 
        className={`flex items-center p-3 cursor-pointer rounded-xl transition-colors ${isActive ? 'bg-emerald-50' : 'hover:bg-slate-50'}`}
        onMouseDown={(e) => { e.preventDefault(); onSelect(); }}
    >
        <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center shrink-0 mr-4">
            <MapPin size={20} />
        </div>
        <div className="flex-1 min-w-0">
            <div className="font-semibold text-slate-800 truncate">{item.name}</div>
            <div className="text-xs text-slate-500 truncate">Location</div>
        </div>
        <ChevronRight size={16} className="text-slate-400" />
    </div>
);

export const CategorySearchResult = ({ item, isActive, onSelect }) => (
    <div 
        className={`flex items-center p-3 cursor-pointer rounded-xl transition-colors ${isActive ? 'bg-emerald-50' : 'hover:bg-slate-50'}`}
        onMouseDown={(e) => { e.preventDefault(); onSelect(); }}
    >
        <div className="w-10 h-10 rounded-full bg-purple-50 text-purple-500 flex items-center justify-center shrink-0 mr-4">
            {/* Can use dynamic icons here, defaulting to BookOpen */}
            <BookOpen size={20} />
        </div>
        <div className="flex-1 min-w-0">
            <div className="font-semibold text-slate-800 truncate">{item.name}</div>
            <div className="text-xs text-slate-500 truncate">Category</div>
        </div>
        <ChevronRight size={16} className="text-slate-400" />
    </div>
);

export const SearchSection = ({ title, children }) => {
    if (!children || (Array.isArray(children) && children.length === 0)) return null;
    return (
        <div className="mb-4 last:mb-0">
            <div className="text-xs font-bold text-slate-400 tracking-wider uppercase px-3 mb-2">{title}</div>
            <div>{children}</div>
        </div>
    );
};
