import React from 'react';
import { Video, FileText, Play, Check } from 'lucide-react';

const VideoPlayerArea = ({
    currentFile,
    videoRef,
    handleVideoEnd,
    handleVideoLoad,
    handlePlaybackRate,
    playbackSpeed,
    toggleFileCompletion,
    progress,
    onNextVideo
}) => {
    return (
        <div className="flex-1 bg-black p-4 flex flex-col h-full overflow-y-auto relative">
            {!currentFile ? (
                <div className="flex-1 flex flex-col items-center justify-center text-gray-500">
                    <Video size={64} className="mb-4 opacity-20" />
                    <p>Select a video to play</p>
                </div>
            ) : (
                <div className="w-full h-full flex flex-col">
                    {currentFile.mimeType?.startsWith('video/') ? (
                        <div className="flex-1 flex flex-col relative bg-black rounded-lg overflow-hidden shadow-2xl border border-gray-800">
                            <video
                                ref={videoRef}
                                key={currentFile.path}
                                controls
                                className="w-full h-full object-contain"
                                autoPlay
                                onEnded={handleVideoEnd}
                                onLoadedMetadata={handleVideoLoad}
                            >
                                <source src={URL.createObjectURL(currentFile.file)} type={currentFile.mimeType} />
                                Your browser does not support the video tag.
                            </video>

                            {/* Speed Controls */}
                            <div className="absolute top-4 right-4 bg-black/70 backdrop-blur-md rounded-lg p-1 flex items-center gap-1 opacity-100 hover:opacity-100 transition-opacity z-10">
                                <span className="text-xs font-bold text-gray-400 px-2">Speed</span>
                                {[1, 1.25, 1.5, 1.75, 2].map(speed => (
                                    <button
                                        key={speed}
                                        onClick={() => handlePlaybackRate(speed)}
                                        className={`px-2 py-1 text-xs font-medium rounded transition ${playbackSpeed === speed ? 'bg-blue-600 text-white' : 'hover:bg-white/20 text-white'
                                            }`}
                                    >
                                        {speed}x
                                    </button>
                                ))}
                            </div>
                        </div>
                    ) : currentFile.mimeType === 'application/pdf' ? (
                        <iframe src={URL.createObjectURL(currentFile.file)} className="w-full flex-1 rounded-lg border border-gray-700 bg-white" title={currentFile.name} />
                    ) : (
                        <div className="p-12 text-center border border-gray-700 rounded-lg bg-gray-900">
                            <FileText size={48} className="mx-auto mb-4 text-gray-600" />
                            <p>Preview not available</p>
                        </div>
                    )}

                    <div className="p-4 bg-gray-900 border-t border-gray-800 flex items-center justify-between shrink-0">
                        <div><h1 className="text-lg font-bold text-gray-100">{currentFile.name}</h1></div>
                        <div className="flex items-center gap-4">
                            <span className="text-xs text-gray-500 flex items-center gap-1">
                                <Play size={10} className="animate-pulse text-green-500" /> Autoplay On
                            </span>

                            <button
                                onClick={onNextVideo}
                                className="bg-gray-800 hover:bg-gray-700 text-white px-4 py-2 rounded-lg font-semibold transition flex items-center gap-2"
                            >
                                Next <Play size={14} />
                            </button>

                            <button
                                onClick={() => toggleFileCompletion(currentFile)}
                                className={`px-4 py-2 rounded-lg font-semibold transition flex items-center gap-2 ${progress[currentFile.path]?.status === 'completed' ? 'bg-green-600 hover:bg-green-700 text-white' : 'bg-gray-700 hover:bg-gray-600 text-gray-200'}`}
                            >
                                {progress[currentFile.path]?.status === 'completed' ? <Check size={18} /> : <Check size={18} className="opacity-50" />}
                                {progress[currentFile.path]?.status === 'completed' ? 'Completed' : 'Mark Complete'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default VideoPlayerArea;
