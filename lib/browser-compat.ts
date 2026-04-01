/**
 * Browser compatibility utilities
 */

export function getMediaStream(constraints: MediaStreamConstraints): Promise<MediaStream> {
  // Check if running on HTTPS or localhost
  const isSecureContext = 
    typeof window !== 'undefined' && (
      window.isSecureContext || 
      window.location.protocol === 'https:' || 
      window.location.hostname === 'localhost' || 
      window.location.hostname === '127.0.0.1' ||
      window.location.hostname === '[::1]'
    );

  if (typeof window !== 'undefined' && !isSecureContext) {
    const currentUrl = window.location.href;
    let errorMsg = 'Camera chỉ hoạt động trên HTTPS hoặc localhost.\n\n';
    errorMsg += 'Bạn đang truy cập qua: ' + currentUrl + '\n\n';
    errorMsg += 'Giải pháp:\n';
    errorMsg += '1. Sử dụng localhost: http://localhost:3000\n';
    errorMsg += '2. Hoặc sử dụng HTTPS\n';
    errorMsg += '3. Trên mobile: Truy cập qua localhost thay vì IP address';
    return Promise.reject(new Error(errorMsg));
  }

  // Modern browsers (Chrome 53+, Firefox 36+, Safari 11+)
  if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
    return navigator.mediaDevices.getUserMedia(constraints);
  }

  // Legacy browsers - try different prefixes
  const getUserMedia =
    (navigator as any).getUserMedia ||
    (navigator as any).webkitGetUserMedia ||
    (navigator as any).mozGetUserMedia ||
    (navigator as any).msGetUserMedia;

  if (getUserMedia) {
    return new Promise((resolve, reject) => {
      getUserMedia.call(navigator, constraints, resolve, reject);
    });
  }

  // No support at all - check if we're in a browser environment
  if (typeof navigator === 'undefined' || typeof window === 'undefined') {
    return Promise.reject(
      new Error('Không thể truy cập camera. Vui lòng chạy trong trình duyệt.')
    );
  }

  // No support at all
  const browser = getBrowserName();
  let errorMessage = 'Trình duyệt không hỗ trợ truy cập camera. ';
  
  if (browser === 'Unknown') {
    errorMessage += 'Vui lòng sử dụng trình duyệt hiện đại như Chrome, Firefox, Edge, hoặc Safari 11+.';
  } else {
    errorMessage += `Vui lòng cập nhật ${browser} lên phiên bản mới nhất.`;
  }
  
  // Check if it's a secure context issue
  if (!isSecureContext) {
    errorMessage += '\n\nLưu ý: Camera chỉ hoạt động trên HTTPS hoặc localhost.';
  }

  return Promise.reject(new Error(errorMessage));
}

export function setVideoSource(video: HTMLVideoElement, stream: MediaStream) {
  if ('srcObject' in video) {
    // Modern browsers
    video.srcObject = stream;
    // Ensure video plays
    video.play().catch((error) => {
      console.error('Error playing video:', error);
    });
  } else {
    // Legacy browsers (Safari < 11, older Chrome)
    (video as any).src = (window.URL as any).createObjectURL(stream);
    (video as any).play().catch((error: any) => {
      console.error('Error playing video:', error);
    });
  }
}

export function stopMediaStream(stream: MediaStream | null) {
  if (stream) {
    stream.getTracks().forEach((track) => {
      track.stop();
    });
  }
}

export function isSafari(): boolean {
  return /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
}

export function isIOS(): boolean {
  return /iPad|iPhone|iPod/.test(navigator.userAgent);
}

export function isAndroid(): boolean {
  return /Android/.test(navigator.userAgent);
}

export function getSimplifiedConstraints(isSafari: boolean, isIOS: boolean) {
  if (isSafari || isIOS) {
    // Safari and iOS need simpler constraints
    return {
      video: {
        facingMode: 'user',
      },
    };
  }

  // Other browsers can handle more complex constraints
  return {
    video: {
      width: { ideal: 640 },
      height: { ideal: 480 },
      facingMode: 'user',
    },
  };
}

export function getCameraErrorMessage(error: any): string {
  let errorMessage = 'Không thể truy cập camera. ';

  if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
    const browser = getBrowserName();
    if (browser === 'Safari') {
      errorMessage +=
        'Vui lòng cho phép quyền truy cập camera: Safari > Cài đặt > Safari > Website Settings > Camera';
    } else if (browser === 'Chrome' || browser === 'Edge') {
      errorMessage +=
        'Vui lòng click vào biểu tượng khóa trên thanh địa chỉ và cho phép quyền camera.';
    } else {
      errorMessage += 'Vui lòng cho phép quyền truy cập camera trong cài đặt trình duyệt.';
    }
  } else if (error.name === 'NotFoundError' || error.name === 'DevicesNotFoundError') {
    errorMessage += 'Không tìm thấy camera. ';
    errorMessage += 'Vui lòng kiểm tra:\n';
    errorMessage += '1. Camera đã được kết nối với máy tính\n';
    errorMessage += '2. Camera không bị lỗi\n';
    errorMessage += '3. Camera không đang được sử dụng bởi ứng dụng khác\n';
    errorMessage += '4. Thử đóng các ứng dụng khác đang dùng camera';
  } else if (error.name === 'NotReadableError' || error.name === 'TrackStartError') {
    errorMessage += 'Camera đang được sử dụng bởi ứng dụng khác. ';
    errorMessage += 'Vui lòng đóng các ứng dụng khác (Zoom, Teams, Skype, v.v.) và thử lại.';
  } else if (
    error.name === 'OverconstrainedError' ||
    error.name === 'ConstraintNotSatisfiedError'
  ) {
    errorMessage += 'Camera không hỗ trợ yêu cầu. Vui lòng thử lại với camera khác.';
  } else if (error.name === 'NotSupportedError' || error.message?.includes('not supported')) {
    const browser = getBrowserName();
    const currentUrl = typeof window !== 'undefined' ? window.location.href : '';
    const isIPAddress = currentUrl.match(/^https?:\/\/(\d{1,3}\.){3}\d{1,3}/);
    
    errorMessage += 'Trình duyệt không hỗ trợ truy cập camera. ';
    if (browser === 'Unknown') {
      errorMessage += 'Vui lòng sử dụng Chrome, Firefox, Edge, hoặc Safari 11+.';
    } else {
      errorMessage += `Vui lòng cập nhật ${browser} lên phiên bản mới nhất.`;
    }
    
    if (isIPAddress) {
      errorMessage += '\n\n⚠️ QUAN TRỌNG: Bạn đang truy cập qua IP address.';
      errorMessage += '\nCamera chỉ hoạt động trên HTTPS hoặc localhost.';
      errorMessage += '\n\nGiải pháp:';
      errorMessage += '\n1. Trên máy tính: Truy cập http://localhost:3000';
      errorMessage += '\n2. Trên mobile: Kết nối cùng mạng WiFi và truy cập http://localhost:3000';
      errorMessage += '\n   (Nếu không được, thử http://127.0.0.1:3000)';
      errorMessage += '\n3. Hoặc cài đặt HTTPS cho server';
    } else {
      errorMessage += '\n\nLưu ý: Camera chỉ hoạt động trên HTTPS hoặc localhost.';
    }
  } else {
    errorMessage += 'Vui lòng thử lại hoặc kiểm tra cài đặt camera.';
    if (error.message) {
      errorMessage += `\n\nChi tiết: ${error.message}`;
    }
  }

  return errorMessage;
}

function getBrowserName(): string {
  const userAgent = navigator.userAgent;

  if (userAgent.indexOf('Firefox') > -1) {
    return 'Firefox';
  }
  if (userAgent.indexOf('Chrome') > -1 && userAgent.indexOf('Edg') === -1) {
    return 'Chrome';
  }
  if (userAgent.indexOf('Safari') > -1 && userAgent.indexOf('Chrome') === -1) {
    return 'Safari';
  }
  if (userAgent.indexOf('Edg') > -1) {
    return 'Edge';
  }
  if (userAgent.indexOf('Opera') > -1 || userAgent.indexOf('OPR') > -1) {
    return 'Opera';
  }

  return 'Unknown';
}

