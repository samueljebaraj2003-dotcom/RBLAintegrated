import React, { useState, useRef, useEffect } from "react";
import { toPng } from "html-to-image";
import Draggable from "react-draggable";
import "./Bags.css";

export default function BagCustomizer() {
  const [activeStickers, setActiveStickers] = useState([]);
  const [savedDesigns, setSavedDesigns] = useState([]);
  const bagRef = useRef(null);

  const bagImageUrl = "/Images/frontside.jpg";

  const proxify = (url) =>
    `http://localhost:5000/api/designs/proxy?url=${encodeURIComponent(url)}`;

  const stickers = [
    { id: 1, src: proxify("https://img.icons8.com/color/96/flower.png") },
    { id: 2, src: proxify("https://img.icons8.com/color/96/star.png") },
    { id: 3, src: proxify("https://img.icons8.com/emoji/96/red-heart.png") },
    { id: 4, src: proxify("https://img.icons8.com/color/96/butterfly.png") },
    { id: 5, src: proxify("https://img.icons8.com/color/96/sun.png") },
    { id: 6, src: proxify("https://img.icons8.com/color/96/leaf.png") },
    { id: 7, src: proxify("https://img.icons8.com/color/96/moon.png") },
    { id: 8, src: proxify("https://img.icons8.com/color/96/cloud.png") },
    { id: 9, src: proxify("https://img.icons8.com/color/96/rainbow.png") },
    { id: 10, src: proxify("https://img.icons8.com/color/96/snowflake.png") },
    { id: 11, src: proxify("https://img.icons8.com/color/96/unicorn.png") },
    { id: 12, src: proxify("https://img.icons8.com/color/96/cat.png") },
  ];
// Add a sticker at default position
  const addSticker = (src) => {
    setActiveStickers([
      ...activeStickers,
      { id: Date.now(), src, x: 50, y: 50 },
    ]);
  };
// Update sticker position after drag
  const handleDragStop = (e, data, id) => {
    setActiveStickers((prev) =>
      prev.map((s) => (s.id === id ? { ...s, x: data.x, y: data.y } : s))
    );
  };

  //Save the img to db
  const handleSaveDesign = () => {
    if (!bagRef.current) return;

    toPng(bagRef.current, { cacheBust: true, useCORS: true })
      .then((dataUrl) => {
        const newDesign = {
          id: Date.now(),
          image: dataUrl,
          config: { stickers: activeStickers },
          type: "bag",
        };

        setSavedDesigns([newDesign, ...savedDesigns]);

        fetch("http://localhost:5000/api/designs/save", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(newDesign),
        })
          .then(async (res) => {
            if (!res.ok) {
              const errorText = await res.text();
              throw new Error(`Error ${res.status}: ${errorText}`);
            }
            return res.json();
          })
          .then((data) => console.log("Saved to DB:", data))
          .catch((err) => console.error("DB Save failed:", err));
      })
      .catch(console.error);
  };

  const handleLoadDesign = (design) => {
    setActiveStickers(design.config.stickers || []);
  };

  const handleDeleteDesign = (id) => {
    setSavedDesigns((prev) => prev.filter((d) => d._id !== id && d.id !== id));
    fetch("http://localhost:5000/api/designs/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    })
      .then((res) => res.json())
      .then((data) => console.log("Deleted from DB:", data))
      .catch(console.error);
  };

  useEffect(() => {
    fetch("http://localhost:5000/api/designs?type=bag")
      .then((res) => res.json())
      .then((data) => setSavedDesigns(data))
      .catch((err) => console.error("DB Load error:", err));
  }, []);

  return (
    <div className="bags-layout" style={{ display: "flex", gap: 20 }}>
      {/* Stickers Sidebar */}
      <div className="sidebar" style={{ width: 150 }}>
        <h3>🌟 Stickers</h3>
        <div
          className="sticker-gallery"
          style={{ display: "flex", flexWrap: "wrap", gap: 8 }}
        >
          {stickers.map((sticker) => (
            <img
              key={sticker.id}
              src={sticker.src}
              alt="sticker"
              className="sticker-thumb"
              style={{ width: 50, height: 50, cursor: "pointer" }}
              onClick={() => addSticker(sticker.src)}
            />
          ))}
        </div>
      </div>

      {/* Main Editor */}
      <div className="bags-container" style={{ flexGrow: 1 }}>
        <h1>👜 Bag Customizer</h1>
        <p>Add stickers to your bag and save your design.</p>

        <div
          ref={bagRef}
          className="bag-preview"
          style={{
            width: 450,
            height: 600,
            position: "relative",
            border: "1px solid #ccc",
            backgroundImage: `url(${bagImageUrl})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
            overflow: "hidden",
          }}
        >
          {activeStickers.map((sticker) => (
            <Draggable
              key={sticker.id}
              bounds="parent"
              position={{ x: sticker.x, y: sticker.y }}
              onStop={(e, data) => handleDragStop(e, data, sticker.id)}
            >
              <img
                src={sticker.src}
                alt="sticker"
                style={{
                  width: 50,
                  height: 50,
                  cursor: "grab",
                  userSelect: "none",
                  position: "absolute",
                }}
                draggable={false}
                onDoubleClick={() =>
                  setActiveStickers((prev) =>
                    prev.filter((s) => s.id !== sticker.id)
                  )
                }
              />
            </Draggable>
          ))}
        </div>

        <button
          onClick={handleSaveDesign}
          style={{ marginTop: 15, padding: "8px 16px", cursor: "pointer" }}
        >
          💾 Save Design
        </button>
      </div>

      {/* Saved Designs Sidebar */}
      <div className="sidebar" style={{ width: 150 }}>
        <h3>📂 Saved Designs</h3>
        <div
          className="sticker-gallery"
          style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 10 }}
        >
          {savedDesigns.map((design) => (
            <div
              key={design._id || design.id}
              className="saved-design-wrapper"
              style={{ position: "relative" }}
            >
              <img
                src={design.image}
                alt="saved"
                className="sticker-thumb"
                style={{ width: "100%", cursor: "pointer" }}
                onClick={() => handleLoadDesign(design)}
              />
              <button
                className="delete-btn"
                style={{
                  position: "absolute",
                  top: 2,
                  right: 2,
                  background: "rgba(255, 255, 255, 0.8)",
                  border: "none",
                  borderRadius: "50%",
                  cursor: "pointer",
                }}
                onClick={() => handleDeleteDesign(design._id || design.id)}
              >
                ❌
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
