import React, { useRef, useState } from 'react';
import { useElementExposure } from 'react-haiku';

export function UseElementExposureDemo() {
  const elementRef = useRef(null);
  const [threshold, setThreshold] = useState(0.5);
  const { exposureSeconds } = useElementExposure(elementRef, {
    threshold,
  });

  return (
    <div className="demo-container-center">
      <b style={{ marginBottom: "1em" }}>Element Exposure Tracker</b>
      
      <div className="demo-controls">
        <label style={{ display: "block", marginBottom: "0.5em" }}>
          Visibility Threshold: {(threshold * 100).toFixed(0)}%
          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={threshold}
            onChange={(e) => setThreshold(parseFloat(e.target.value))}
            style={{ width: "100%", marginTop: "0.5em" }}
          />
        </label>
      </div>
      
      <div
        ref={elementRef}
        style={{
          height: "120px",
          border: "2px solid #E46B39",
          borderRadius: "8px",
          padding: "20px",
          margin: "20px 0",
          background: "#17053219",
          textAlign: "center",
        }}
      >
        <p style={{ marginBottom: "0.5em", fontWeight: "bold" }}>
          Tracked Element
        </p>
        <p style={{ marginBottom: "0.5em" }}>
          This element is being tracked for exposure time
        </p>
        <p style={{ marginBottom: "0.5em", fontSize: "1.2em" }}>
          Exposure: <strong>{exposureSeconds}</strong> seconds
        </p>
      </div>
      
      <small style={{ marginTop: "1em", color: "#888", display: "block" }}>
        Scroll this element in/out of view or switch browser tabs to test
      </small>
    </div>
  );
}