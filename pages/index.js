import React, { useState, useEffect } from 'react';
import Head from 'next/head';

export default function Home() {
  // Common image settings
  const [bgColor, setBgColor] = useState('#000000');
  const [bgImage, setBgImage] = useState('https://ellmgkaclgqqszcknhrg.supabase.co/storage/v1/object/public/market-images/markets/ques-temp.png');
  const [width, setWidth] = useState('1200');
  const [height, setHeight] = useState('630');
  const [activeTab, setActiveTab] = useState(0);
  
  // Text settings for all three overlays
  const [textSettings, setTextSettings] = useState([
    {
      text: 'Will Bitcoin reach $50k by the end of 2025?',
      fontSize: '35',
      textColor: '#ffffff',
      textPosition: 'center',
      textAlign: 'center',
      xPosition: -300,
      yPosition: -170
    },
    {
      text: 'YES $0.15',
      fontSize: '25',
      textColor: '#ffffff',
      textPosition: 'bottom',
      textAlign: 'center',
      xPosition: -260,
      yPosition: -100
    },
    {
      text: 'NO $0.15',
      fontSize: '24',
      textColor: '#ffffff',
      textPosition: 'bottom',
      textAlign: 'center',
      xPosition: 150,
      yPosition: -100
    }
  ]);
  
  const [imageUrl, setImageUrl] = useState('');

  useEffect(() => {
    updateImageUrl();
  }, []);

  const updateImageUrl = () => {
    let url = `/api/text-overlay?width=${width}&height=${height}`;
    
    // Add background image if provided, otherwise use background color
    if (bgImage) {
      url += `&bgImage=${encodeURIComponent(bgImage)}`;
    } else {
      url += `&bgColor=${encodeURIComponent(bgColor)}`;
    }
    
    // Add parameters for each text element
    textSettings.forEach((settings, index) => {
      const num = index + 1;
      if (settings.text) {
        url += `&text${num}=${encodeURIComponent(settings.text)}`;
        url += `&fontSize${num}=${settings.fontSize}`;
        url += `&textColor${num}=${encodeURIComponent(settings.textColor)}`;
        url += `&textPosition${num}=${settings.textPosition}`;
        url += `&textAlign${num}=${settings.textAlign}`;
        url += `&x${num}=${settings.xPosition}`;
        url += `&y${num}=${settings.yPosition}`;
      }
    });
    
    setImageUrl(url);
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <Head>
        <title>Text Overlay Generator</title>
      </Head>

      <h1>Text Overlay Image Generator</h1>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', maxWidth: '1000px', margin: '0 auto', padding: '20px' }}>
        <div style={{ width: '45%' }}>
          <h2>Text Overlay Settings</h2>
          
          {/* Text element tabs */}
          <div style={{ display: 'flex', marginBottom: '20px', borderBottom: '1px solid #ddd' }}>
            {textSettings.map((_, index) => (
              <button
                key={`tab-${index}`}
                onClick={() => setActiveTab(index)}
                style={{
                  padding: '10px 20px',
                  backgroundColor: activeTab === index ? '#f0f0f0' : 'transparent',
                  border: 'none',
                  borderBottom: activeTab === index ? '2px solid #0070f3' : 'none',
                  cursor: 'pointer',
                  fontWeight: activeTab === index ? 'bold' : 'normal'
                }}
              >
                Text {index + 1}
              </button>
            ))}
          </div>
          
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '5px' }}>Text:</label>
            <input 
              type="text" 
              value={textSettings[activeTab].text} 
              onChange={(e) => {
                const newTextSettings = [...textSettings];
                newTextSettings[activeTab].text = e.target.value;
                setTextSettings(newTextSettings);
              }} 
              style={{ width: '100%', padding: '8px' }}
            />
          </div>
          
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '5px' }}>Font Size (px):</label>
            <input 
              type="number" 
              value={textSettings[activeTab].fontSize} 
              onChange={(e) => {
                const newTextSettings = [...textSettings];
                newTextSettings[activeTab].fontSize = e.target.value;
                setTextSettings(newTextSettings);
                updateImageUrl();
              }}
              style={{ width: '100%', padding: '8px' }}
            />
          </div>
          
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '5px' }}>Text Color:</label>
            <input 
              type="color" 
              value={textSettings[activeTab].textColor} 
              onChange={(e) => {
                const newTextSettings = [...textSettings];
                newTextSettings[activeTab].textColor = e.target.value;
                setTextSettings(newTextSettings);
                updateImageUrl();
              }}
              style={{ width: '50px', height: '30px' }}
            />
          </div>
          
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '5px' }}>Background Color:</label>
            <input 
              type="color" 
              value={bgColor} 
              onChange={(e) => setBgColor(e.target.value)} 
              style={{ width: '50px', height: '30px' }}
            />
            <small style={{ display: 'block', marginTop: '5px' }}>
              Only used when no background image is provided
            </small>
          </div>
          
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '5px' }}>Background Image URL:</label>
            <input 
              type="text" 
              value={bgImage} 
              onChange={(e) => setBgImage(e.target.value)} 
              style={{ width: '100%', padding: '8px' }}
              placeholder="Enter image URL"
            />
            <small style={{ display: 'block', marginTop: '5px' }}>
              Leave empty to use background color instead
            </small>
          </div>
          
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '5px' }}>Text Position:</label>
            <div style={{ display: 'flex', gap: '10px' }}>
              <label>
                <input
                  type="radio"
                  value="top"
                  checked={textSettings[activeTab].textPosition === 'top'}
                  onChange={() => {
                    const newTextSettings = [...textSettings];
                    newTextSettings[activeTab].textPosition = 'top';
                    setTextSettings(newTextSettings);
                    updateImageUrl();
                  }}
                />
                Top
              </label>
              <label>
                <input
                  type="radio"
                  value="center"
                  checked={textSettings[activeTab].textPosition === 'center'}
                  onChange={() => {
                    const newTextSettings = [...textSettings];
                    newTextSettings[activeTab].textPosition = 'center';
                    setTextSettings(newTextSettings);
                    updateImageUrl();
                  }}
                />
                Center
              </label>
              <label>
                <input
                  type="radio"
                  value="bottom"
                  checked={textSettings[activeTab].textPosition === 'bottom'}
                  onChange={() => {
                    const newTextSettings = [...textSettings];
                    newTextSettings[activeTab].textPosition = 'bottom';
                    setTextSettings(newTextSettings);
                    updateImageUrl();
                  }}
                />
                Bottom
              </label>
            </div>
          </div>
          
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '5px' }}>Text Alignment:</label>
            <div style={{ display: 'flex', gap: '10px' }}>
              <label>
                <input
                  type="radio"
                  value="left"
                  checked={textSettings[activeTab].textAlign === 'left'}
                  onChange={() => {
                    const newTextSettings = [...textSettings];
                    newTextSettings[activeTab].textAlign = 'left';
                    setTextSettings(newTextSettings);
                    updateImageUrl();
                  }}
                />
                Left
              </label>
              <label>
                <input
                  type="radio"
                  value="center"
                  checked={textSettings[activeTab].textAlign === 'center'}
                  onChange={() => {
                    const newTextSettings = [...textSettings];
                    newTextSettings[activeTab].textAlign = 'center';
                    setTextSettings(newTextSettings);
                    updateImageUrl();
                  }}
                />
                Center
              </label>
              <label>
                <input
                  type="radio"
                  value="right"
                  checked={textSettings[activeTab].textAlign === 'right'}
                  onChange={() => {
                    const newTextSettings = [...textSettings];
                    newTextSettings[activeTab].textAlign = 'right';
                    setTextSettings(newTextSettings);
                    updateImageUrl();
                  }}
                />
                Right
              </label>
            </div>
          </div>
          
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '5px' }}>Fine-tune Text Position:</label>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px' }}>
              {/* Up arrow */}
              <button 
                onClick={() => {
                  const newTextSettings = [...textSettings];
                  newTextSettings[activeTab].yPosition -= 10;
                  setTextSettings(newTextSettings);
                  updateImageUrl();
                }}
                style={{
                  width: '40px',
                  height: '40px',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  fontSize: '20px'
                }}
              >
                ⬆️
              </button>
              
              {/* Left, coords display, Right */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <button 
                  onClick={() => {
                    const newTextSettings = [...textSettings];
                    newTextSettings[activeTab].xPosition -= 10;
                    setTextSettings(newTextSettings);
                    updateImageUrl();
                  }}
                  style={{
                    width: '40px',
                    height: '40px',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    fontSize: '20px'
                  }}
                >
                  ⬅️
                </button>
                <div style={{ margin: '0 10px', textAlign: 'center' }}>
                  X: {textSettings[activeTab].xPosition}, Y: {textSettings[activeTab].yPosition}
                </div>
                <button 
                  onClick={() => {
                    const newTextSettings = [...textSettings];
                    newTextSettings[activeTab].xPosition += 10;
                    setTextSettings(newTextSettings);
                    updateImageUrl();
                  }}
                  style={{
                    width: '40px',
                    height: '40px',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    fontSize: '20px'
                  }}
                >
                  ➡️
                </button>
              </div>
              
              {/* Down arrow */}
              <button 
                onClick={() => {
                  const newTextSettings = [...textSettings];
                  newTextSettings[activeTab].yPosition += 10;
                  setTextSettings(newTextSettings);
                  updateImageUrl();
                }}
                style={{
                  width: '40px',
                  height: '40px',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  fontSize: '20px'
                }}
              >
                ⬇️
              </button>
              
              {/* Reset button */}
              <button 
                onClick={() => {
                  const newTextSettings = [...textSettings];
                  newTextSettings[activeTab].xPosition = 0;
                  newTextSettings[activeTab].yPosition = 0;
                  setTextSettings(newTextSettings);
                  updateImageUrl();
                }}
                style={{
                  marginTop: '10px',
                  padding: '5px 10px'
                }}
              >
                Reset Position
              </button>
            </div>
          </div>
          
          <div style={{ marginBottom: '20px' }}>

            <label style={{ display: 'block', marginBottom: '5px' }}>Width (px):</label>
            <input 
              type="number" 
              value={width} 
              onChange={(e) => setWidth(e.target.value)} 
              style={{ width: '100%', padding: '8px' }}
            />
          </div>
          
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '5px' }}>Height (px):</label>
            <input 
              type="number" 
              value={height} 
              onChange={(e) => setHeight(e.target.value)} 
              style={{ width: '100%', padding: '8px' }}
            />
          </div>
          
          <button 
            onClick={updateImageUrl} 
            style={{ padding: '10px 20px', backgroundColor: '#0070f3', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}
          >
            Generate Image
          </button>
        </div>
        
        <div>
          <h2>Generated Image</h2>
          {imageUrl && (
            <div>
              <div style={{ border: '1px solid #ddd', marginBottom: '10px' }}>
                <img src={imageUrl} alt="Generated text overlay" style={{ maxWidth: '100%' }} />
              </div>
              <p>Image URL: <a href={imageUrl} target="_blank" rel="noopener noreferrer">{imageUrl}</a></p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
