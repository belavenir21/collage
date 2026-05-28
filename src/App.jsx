import { useState, useRef, useEffect } from 'react';
import { Download, Upload, Image as ImageIcon, Trash2, Copy, Columns } from 'lucide-react';

export default function App() {
  const [mode, setMode] = useState('single'); // 'single' | 'double'
  const [images, setImages] = useState([null, null]);
  const [imageUrls, setImageUrls] = useState([null, null]);
  const canvasRef = useRef(null);

  const handleImageUpload = (index, e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const newImages = [...images];
        const newUrls = [...imageUrls];
        
        if (mode === 'single') {
          // 싱글 모드에서는 같은 이미지를 양쪽 모두에 설정
          newImages[0] = img;
          newImages[1] = img;
          newUrls[0] = event.target.result;
          newUrls[1] = event.target.result;
        } else {
          newImages[index] = img;
          newUrls[index] = event.target.result;
        }
        
        setImages(newImages);
        setImageUrls(newUrls);
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  const removeImage = (index) => {
    const newImages = [...images];
    const newUrls = [...imageUrls];
    
    if (mode === 'single') {
      newImages[0] = null;
      newImages[1] = null;
      newUrls[0] = null;
      newUrls[1] = null;
    } else {
      newImages[index] = null;
      newUrls[index] = null;
    }
    
    setImages(newImages);
    setImageUrls(newUrls);
  };

  // 모드 변경 시 이미지 초기화
  const handleModeChange = (newMode) => {
    setMode(newMode);
    setImages([null, null]);
    setImageUrls([null, null]);
  };

  const drawCollage = () => {
    if (!canvasRef.current || !images[0] || !images[1]) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    const img1 = images[0];
    const img2 = images[1];

    const targetHeight = img1.height;
    const img1Width = img1.width;
    const img2Width = img2.width * (targetHeight / img2.height);

    canvas.width = img1Width + img2Width;
    canvas.height = targetHeight;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.drawImage(img1, 0, 0, img1Width, targetHeight);
    ctx.drawImage(img2, img1Width, 0, img2Width, targetHeight);
  };

  useEffect(() => {
    if (images[0] && images[1]) {
      drawCollage();
    }
  }, [images]);

  const downloadImage = () => {
    if (!canvasRef.current || !images[0] || !images[1]) return;
    const link = document.createElement('a');
    link.download = 'my-4cuts-collage.png';
    link.href = canvasRef.current.toDataURL('image/png', 1.0);
    link.click();
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center py-10 px-4">
      <div className="max-w-md w-full space-y-6">
        
        {/* 헤더 섹션 */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">
            인생네컷 콜라주
          </h1>
          <p className="text-gray-500 text-sm">
            사진을 업로드하고 간편하게 합쳐보세요!
          </p>
        </div>

        {/* 탭 메뉴 */}
        <div className="flex p-1 bg-gray-200 rounded-xl">
          <button
            onClick={() => handleModeChange('single')}
            className={`flex-1 py-2 px-2 rounded-lg flex items-center justify-center gap-1.5 text-sm font-medium transition-colors ${
              mode === 'single' ? 'bg-white text-pink-500 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <Copy size={16} />
            사진 하나로 두 장
          </button>
          <button
            onClick={() => handleModeChange('double')}
            className={`flex-1 py-2 px-2 rounded-lg flex items-center justify-center gap-1.5 text-sm font-medium transition-colors ${
              mode === 'double' ? 'bg-white text-pink-500 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <Columns size={16} />
            서로 다른 두 장
          </button>
        </div>

        {/* 사진 업로드 영역 */}
        <div className="space-y-4">
          {mode === 'single' ? (
            // 싱글 모드 UI (업로드 영역 1개)
            <div className="relative group">
              {imageUrls[0] ? (
                <div className="relative rounded-2xl overflow-hidden border-2 border-transparent shadow-sm hover:shadow-md transition-all">
                  <img src={imageUrls[0]} alt="Uploaded" className="w-full h-48 object-cover" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <button onClick={() => removeImage(0)} className="bg-white/90 text-red-600 p-2 rounded-full hover:bg-white hover:scale-110 transition-transform">
                      <Trash2 size={20} />
                    </button>
                  </div>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-gray-300 rounded-2xl cursor-pointer bg-white hover:bg-gray-50 hover:border-pink-400 transition-colors">
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <div className="bg-pink-100 p-3 rounded-full mb-3">
                      <Upload className="w-6 h-6 text-pink-500" />
                    </div>
                    <p className="text-sm text-gray-600 font-medium">복제할 사진 업로드</p>
                    <p className="text-xs text-gray-400 mt-1">클릭하여 사진 선택</p>
                  </div>
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(0, e)} />
                </label>
              )}
            </div>
          ) : (
            // 더블 모드 UI (업로드 영역 2개)
            [0, 1].map((index) => (
              <div key={index} className="relative group">
                {imageUrls[index] ? (
                  <div className="relative rounded-2xl overflow-hidden border-2 border-transparent shadow-sm hover:shadow-md transition-all">
                    <img src={imageUrls[index]} alt={`Uploaded ${index + 1}`} className="w-full h-48 object-cover" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <button onClick={() => removeImage(index)} className="bg-white/90 text-red-600 p-2 rounded-full hover:bg-white hover:scale-110 transition-transform">
                        <Trash2 size={20} />
                      </button>
                    </div>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-gray-300 rounded-2xl cursor-pointer bg-white hover:bg-gray-50 hover:border-pink-400 transition-colors">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <div className="bg-pink-100 p-3 rounded-full mb-3">
                        <Upload className="w-6 h-6 text-pink-500" />
                      </div>
                      <p className="text-sm text-gray-600 font-medium">사진 {index + 1} 업로드</p>
                      <p className="text-xs text-gray-400 mt-1">클릭하여 사진 선택</p>
                    </div>
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(index, e)} />
                  </label>
                )}
              </div>
            ))
          )}
        </div>

        {/* 캔버스 렌더링 영역 */}
        {images[0] && images[1] && (
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 space-y-4">
            <h3 className="text-center font-semibold text-gray-700 flex items-center justify-center gap-2">
              <ImageIcon size={18} className="text-pink-500" />
              미리보기
            </h3>
            <div className="flex justify-center bg-gray-100 rounded-xl overflow-hidden p-2">
              <canvas
                ref={canvasRef}
                className="max-w-full h-auto rounded shadow-sm"
                style={{ maxHeight: '400px' }}
              />
            </div>
            <button
              onClick={downloadImage}
              className="w-full flex items-center justify-center gap-2 bg-pink-500 hover:bg-pink-600 text-white py-3 px-4 rounded-xl font-medium transition-colors"
            >
              <Download size={20} />
              콜라주 다운로드
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
