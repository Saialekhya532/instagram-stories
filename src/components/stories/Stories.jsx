import React, { useEffect, useState, useRef } from "react";
import "./stories.css";

const Stories = () => {
  const [stories, setStories] = useState([]);
  const [current, setCurrent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const timerRef = useRef(null);
  const videoRef = useRef(null);

  useEffect(() => {
    fetch("/stories.json")
      .then((res) => res.json())
      .then((data) => {
        setStories(data);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (current === null) return;

    setProgress(0);

    const story = stories[current];

    if (!story) return;

    if (story.type === "image") {
      let start = Date.now();
      timerRef.current = setInterval(() => {
        const elapsed = Date.now() - start;
        setProgress((elapsed / 5000) * 100);
        if (elapsed >= 5000) {
          clearInterval(timerRef.current);
          goNext();
        }
      }, 50);
    } else if (story.type === "video" && videoRef.current) {
      const video = videoRef.current;
      const updateProgress = () => {
        setProgress((video.currentTime / video.duration) * 100);
        if (video.ended) goNext();
      };
      video.addEventListener("timeupdate", updateProgress);
      video.play();
      return () => video.removeEventListener("timeupdate", updateProgress);
    }
    return () => clearInterval(timerRef.current);
  }, [current, stories]);

  const openStory = (index) => setCurrent(index);
  const closeStory = () => setCurrent(null);

  const goNext = () => {
    if (current < stories.length - 1) setCurrent(current + 1);
    else closeStory();
  };

  const goPrev = () => {
    if (current > 0) setCurrent(current - 1);
  };

  if (loading) return <p className="loading">Loading...</p>;

  return (
    <div className="stories-container">
      <div className="thumbnails">
        {stories.map((story, index) => (
          <div
            key={story.id}
            className="thumbnail-wrapper"
            onClick={() => openStory(index)}
          >
            <img
              src={story.thumbnail}
              alt="story thumbnail"
              className="thumbnail"
            />
            <div className="username">{story.userName}</div>
          </div>
        ))}
      </div>

      {current !== null && (
        <div className="viewer">
          <div className="progress-bar">
            <div className="progress" style={{ width: `${progress}%` }}></div>
          </div>

          <div className="story">
            {stories[current].type === "image" ? (
              <img
                src={stories[current].url}
                alt="story"
                className="story-image"
              />
            ) : (
              <video
                ref={videoRef}
                src={stories[current].url}
                className="story-video"
                autoPlay
                controls={false}
              />
            )}
          </div>

          <div className="tap-zone left" onClick={goPrev}></div>
          <div className="tap-zone right" onClick={goNext}></div>

          <button className="close" onClick={closeStory}>
            ✕
          </button>
        </div>
      )}
    </div>
  );
};

export default Stories;
