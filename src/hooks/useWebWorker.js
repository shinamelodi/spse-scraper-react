// hooks/useWebWorker.js
import { useRef, useCallback } from 'react';

export const useWebWorker = (workerFile) => {
  const workerRef = useRef(null);
  const taskIdRef = useRef(0);
  const callbacksRef = useRef({});

  const initializeWorker = useCallback(() => {
    if (!workerRef.current) {
      workerRef.current = new Worker(workerFile);
      
      workerRef.current.onmessage = (event) => {
        const { id, type, data } = event.data;
        const callback = callbacksRef.current[id];
        
        if (callback) {
          callback(data);
          delete callbacksRef.current[id];
        }
      };
      
      workerRef.current.onerror = (error) => {
        console.error('Web Worker error:', error);
      };
    }
  }, [workerFile]);

  const postMessage = useCallback((type, data, callback) => {
    initializeWorker();
    
    const id = ++taskIdRef.current;
    callbacksRef.current[id] = callback;
    
    workerRef.current.postMessage({
      id,
      type,
      data
    });
    
    return id;
  }, [initializeWorker]);

  const terminate = useCallback(() => {
    if (workerRef.current) {
      workerRef.current.terminate();
      workerRef.current = null;
    }
  }, []);

  return {
    postMessage,
    terminate
  };
};