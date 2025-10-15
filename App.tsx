import React, { useState, useEffect, useCallback } from 'react';
import { User, Video, Comment, UserRole, View } from './types';
import Header from './components/Header';
import LoginPage from './components/LoginPage';
import RegisterPage from './components/RegisterPage';
import AdminDashboard from './components/AdminDashboard';
import VideoPlayer from './components/VideoPlayer';
import VideoList from './components/VideoList';
import UploadModal from './components/UploadModal';

// Mock Data
const initialUsers: User[] = [
  { id: 'u1', username: 'admin', password: 'password', role: UserRole.ADMIN, isBlocked: false, registrationDate: new Date('2023-10-26T10:00:00Z'), region: 'USA' },
  { id: 'u2', username: 'user', password: 'password', role: UserRole.USER, isBlocked: false, registrationDate: new Date('2023-10-27T11:30:00Z'), region: 'Canada' },
];

const initialVideos: Video[] = [
  { id: 'v1', title: 'Exploring the Mountains', description: 'A beautiful journey through the snowy peaks.', url: 'https://assets.mixkit.co/videos/preview/mixkit-drone-in-motion-flying-over-a-snowy-mountain-39449-large.mp4', thumbnailUrl: 'https://picsum.photos/seed/v1/400/225', uploader: 'user', likes: 120, dislikes: 5 },
  { id: 'v2', title: 'City at Night', description: 'A timelapse of the city lights.', url: 'https://assets.mixkit.co/videos/preview/mixkit-time-lapse-of-a-city-at-night-4432-large.mp4', thumbnailUrl: 'https://picsum.photos/seed/v2/400/225', uploader: 'user', likes: 250, dislikes: 10 },
  { id: 'v3', title: 'Ocean Waves', description: 'Relaxing sounds of the ocean.', url: 'https://assets.mixkit.co/videos/preview/mixkit-waves-coming-to-the-beach-5016-large.mp4', thumbnailUrl: 'https://picsum.photos/seed/v3/400/225', uploader: 'admin', likes: 500, dislikes: 2 },
];

const initialComments: Comment[] = [
  { id: 'c1', videoId: 'v1', author: 'user', text: 'Amazing scenery!', timestamp: new Date() },
  { id: 'c2', videoId: 'v1', author: 'admin', text: 'Great shot!', timestamp: new Date() },
  { id: 'c3', videoId: 'v2', author: 'user', text: 'Love the city vibes.', timestamp: new Date() },
];

const App: React.FC = () => {
  const [view, setView] = useState<View>(View.PLATFORM);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [videos, setVideos] = useState<Video[]>(initialVideos);
  const [comments, setComments] = useState<Comment[]>(initialComments);
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(initialVideos[0]);
  const [isUploading, setIsUploading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const handleSetView = (newView: View) => {
    if(newView === View.ADMIN && currentUser?.role !== UserRole.ADMIN) {
        // Prevent non-admins from accessing admin panel
        return;
    }
    setView(newView);
  }

  const handleLogin = (username: string, password: string): boolean => {
    const user = users.find(u => u.username === username && u.password === password);
    if (user && !user.isBlocked) {
      setCurrentUser(user);
      setView(View.PLATFORM);
      return true;
    }
    return false;
  };

  const handleRegister = (username: string, password: string): boolean => {
    if (users.some(u => u.username === username)) {
      return false;
    }
    const role = users.length === 0 ? UserRole.ADMIN : UserRole.USER;
    const regions = ['USA', 'Canada', 'UK', 'Australia', 'Germany'];

    const newUser: User = { 
      id: `u${users.length + 1}`, 
      username, 
      password, 
      role, 
      isBlocked: false,
      registrationDate: new Date(),
      region: regions[Math.floor(Math.random() * regions.length)]
    };
    setUsers([...users, newUser]);
    return true;
  };
  
  const handleLogout = () => {
    setCurrentUser(null);
    setView(View.PLATFORM);
    setSearchQuery(''); // Clear search on logout
  };
  
  const handleAddComment = (videoId: string, text: string) => {
    if (!currentUser) return;
    const newComment: Comment = {
      id: `c${comments.length + 1}`,
      videoId,
      author: currentUser.username,
      text,
      timestamp: new Date(),
    };
    setComments([...comments, newComment]);
  };
  
  const handleDeleteComment = (commentId: string) => {
    setComments(comments.filter(c => c.id !== commentId));
  };
  
  const handleRateVideo = (videoId: string, rating: 'like' | 'dislike') => {
      setVideos(videos.map(v => {
          if (v.id === videoId) {
              return rating === 'like' ? {...v, likes: v.likes + 1} : {...v, dislikes: v.dislikes + 1};
          }
          return v;
      }));
       if(selectedVideo && selectedVideo.id === videoId) {
           setSelectedVideo(prev => prev ? (rating === 'like' ? {...prev, likes: prev.likes + 1} : {...prev, dislikes: prev.dislikes + 1}) : null);
       }
  };

  const handleUpload = (videoData: Omit<Video, 'id' | 'likes' | 'dislikes'>) => {
      const newVideo: Video = {
        ...videoData,
        id: `v${videos.length + 1}`,
        likes: 0,
        dislikes: 0,
      };
      setVideos([newVideo, ...videos]);
      setSelectedVideo(newVideo);
  }
  
  // Admin functions
  const handleDeleteUser = (userId: string) => setUsers(users.filter(u => u.id !== userId));
  const handleToggleBlockUser = (userId: string) => {
      setUsers(users.map(u => u.id === userId ? {...u, isBlocked: !u.isBlocked} : u));
  };
  const handleDeleteVideo = (videoId: string) => {
      if(selectedVideo?.id === videoId) {
          setSelectedVideo(videos.find(v => v.id !== videoId) || null);
      }
      setVideos(videos.filter(v => v.id !== videoId));
      setComments(comments.filter(c => c.videoId !== videoId));
  };
  const handleUpdateUserRole = (userId: string, newRole: UserRole) => {
    setUsers(users.map(u => u.id === userId ? { ...u, role: newRole } : u));
  };

  const displayedVideos = videos
    .filter(video =>
      searchQuery === '' ||
      video.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      video.description.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .filter(v => v.id !== selectedVideo?.id);


  const renderContent = () => {
    switch (view) {
      case View.LOGIN:
        return <LoginPage onLogin={handleLogin} onSetView={setView} />;
      case View.REGISTER:
        return <RegisterPage onRegister={handleRegister} onSetView={setView} />;
      case View.ADMIN:
        return <AdminDashboard 
                    currentUser={currentUser!}
                    users={users} 
                    videos={videos} 
                    comments={comments} 
                    onDeleteUser={handleDeleteUser}
                    onToggleBlockUser={handleToggleBlockUser}
                    onDeleteVideo={handleDeleteVideo}
                    onDeleteComment={handleDeleteComment}
                    onUpdateUserRole={handleUpdateUserRole}
                />;
      case View.PLATFORM:
      default:
        return (
            <main className="container mx-auto p-4 sm:p-6 lg:p-8">
                <div className="flex flex-col lg:flex-row gap-8">
                    {selectedVideo ? (
                        <VideoPlayer 
                            video={selectedVideo} 
                            comments={comments.filter(c => c.videoId === selectedVideo.id)}
                            currentUser={currentUser}
                            onAddComment={handleAddComment}
                            onDeleteComment={handleDeleteComment}
                            onRateVideo={handleRateVideo}
                        />
                    ) : (
                        <div className="flex-grow flex items-center justify-center bg-gray-800 rounded-xl min-h-[50vh]">
                            <p className="text-gray-400 text-xl">No video selected or available.</p>
                        </div>
                    )}
                    <div className="flex-shrink-0 w-full lg:w-auto">
                        {currentUser && (
                            <button onClick={() => setIsUploading(true)} className="w-full mb-4 bg-purple-600 text-white py-3 rounded-lg font-semibold hover:bg-purple-700 transition duration-200">
                                Upload New Video
                            </button>
                        )}
                        <VideoList 
                            videos={displayedVideos} 
                            onSelectVideo={setSelectedVideo} 
                            title={searchQuery ? 'Search Results' : 'Up Next'} 
                        />
                    </div>
                </div>
            </main>
        );
    }
  };

  return (
    <div className="bg-gray-900 text-white min-h-screen">
      <Header 
        currentUser={currentUser} 
        onSetView={handleSetView} 
        onLogout={handleLogout}
        searchQuery={searchQuery}
        onSearch={setSearchQuery}
        currentView={view}
      />
      {renderContent()}
      {isUploading && currentUser && (
        <UploadModal 
            onClose={() => setIsUploading(false)} 
            onUpload={handleUpload}
            uploaderName={currentUser.username}
        />
      )}
    </div>
  );
};

export default App;