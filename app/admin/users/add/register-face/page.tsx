'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Cookies from 'js-cookie';
import * as faceapi from 'face-api.js';
import {
  getMediaStream,
  setVideoSource,
  stopMediaStream,
  isSafari,
  isIOS,
  getSimplifiedConstraints,
  getCameraErrorMessage,
} from '@/lib/browser-compat';

export default function RegisterFace() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const userId = searchParams.get('userId');
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [modelsLoaded, setModelsLoaded] = useState(false);

  useEffect(() => {
    const token = Cookies.get('adminToken');
    if (!token) {
      router.push('/admin/login');
      return;
    }

    if (!userId) {
      setMessage('Thiếu thông tin người dùng');
      return;
    }
  }, [router, userId]);

  useEffect(() => {
    const loadModels = async () => {
      try {
        const MODEL_URL = '/models';
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
          faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
        ]);
        setModelsLoaded(true);
        setIsLoading(false);
      } catch (error) {
        console.error('Error loading models:', error);
        setMessage('Lỗi khi tải mô hình nhận diện. Vui lòng tải lại trang.');
        setIsLoading(false);
      }
    };

    loadModels();
  }, []);

  useEffect(() => {
    if (!modelsLoaded) return;

    const startVideo = async () => {
      try {
        const safari = isSafari();
        const ios = isIOS();
        const constraints = getSimplifiedConstraints(safari, ios);
        const stream = await getMediaStream(constraints);
        if (videoRef.current) {
          setVideoSource(videoRef.current, stream);
        }
      } catch (error: any) {
        console.error('Error accessing camera:', error);
        setMessage(getCameraErrorMessage(error));
      }
    };

    startVideo();

    return () => {
      if (videoRef.current?.srcObject) {
        stopMediaStream(videoRef.current.srcObject as MediaStream);
      }
    };
  }, [modelsLoaded]);

  const registerFace = async () => {
    if (!videoRef.current || !canvasRef.current || !modelsLoaded || !userId) return;

    setMessage('Đang xử lý...');

    try {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const displaySize = { width: video.videoWidth, height: video.videoHeight };

      faceapi.matchDimensions(canvas, displaySize);

      const detection = await faceapi
        .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks()
        .withFaceDescriptor();

      if (detection) {
        const resizedDetection = faceapi.resizeResults(detection, displaySize);
        faceapi.draw.drawDetections(canvas, resizedDetection);
        faceapi.draw.drawFaceLandmarks(canvas, resizedDetection);

        // Send descriptor to API
        const descriptor = Array.from(detection.descriptor);
        const response = await fetch('/api/admin/register-face', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId, descriptor }),
        });

        const data = await response.json();
        if (data.success) {
          setMessage('Đăng ký khuôn mặt thành công!');
          setTimeout(() => {
            router.push('/admin/dashboard');
          }, 2000);
        } else {
          setMessage(data.message || 'Lỗi khi đăng ký khuôn mặt.');
        }
      } else {
        setMessage('Không phát hiện khuôn mặt. Vui lòng đảm bảo khuôn mặt trong khung hình.');
      }
    } catch (error) {
      console.error('Error registering face:', error);
      setMessage('Lỗi khi đăng ký. Vui lòng thử lại.');
    }
  };

  return (
    <div className="container">
      <div className="nav">
        <Link href="/admin/dashboard">← Quay lại Dashboard</Link>
      </div>

      <div className="card">
        <h1 style={{ fontSize: '28px', marginBottom: '20px' }}>Đăng ký khuôn mặt</h1>
        
        {isLoading && <p>Đang tải mô hình nhận diện...</p>}
        
        {message && (
          <div style={{
            padding: '12px',
            marginBottom: '20px',
            borderRadius: '8px',
            background: message.includes('thành công') ? '#d4edda' : '#f8d7da',
            color: message.includes('thành công') ? '#155724' : '#721c24'
          }}>
            {message}
          </div>
        )}

        <div style={{ position: 'relative', display: 'inline-block', marginBottom: '20px' }}>
          <video
            ref={videoRef}
            autoPlay
            muted
            playsInline
            style={{
              width: '100%',
              maxWidth: '640px',
              borderRadius: '8px',
              transform: 'scaleX(-1)'
            }}
          />
          <canvas
            ref={canvasRef}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              transform: 'scaleX(-1)'
            }}
          />
        </div>

        <button
          onClick={registerFace}
          disabled={!modelsLoaded || !userId}
          className="btn btn-primary"
          style={{ width: '100%', maxWidth: '640px' }}
        >
          Đăng ký khuôn mặt
        </button>
      </div>
    </div>
  );
}

