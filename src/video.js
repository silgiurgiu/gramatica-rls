import React from "react";
const Video = () => {
  return (
    <div>
      <video width="640" height="360" controls>
        <source
          src={process.env.PUBLIC_URL + "Deşteptarea_Telemunca.mp4"}
          type="video/mp4"
        />
        Your browser does not support the video tag.
      </video>
      <div style={{ marginBottom: "30px" }}></div>
    </div>
  );
};

export default Video;
