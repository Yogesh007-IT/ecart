import React, {useEffect, useRef, useState} from 'react';
import {Mic, MicOff, Move, Volume2, VolumeX, X} from 'lucide-react';
import {Button} from './button.jsx';
import {Card, CardContent} from './card.jsx';
import {useAISetting} from '../context/aiSettingContext.jsx';

const FloatingVoiceAssistant = () => {
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [response, setResponse] = useState('');
  const [showResponse, setShowResponse] = useState(false);
  const [position, setPosition] = useState({
    x: window.innerWidth - 120,
    y: 100,
  });
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({x: 0, y: 0});
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechEnabled, setSpeechEnabled] = useState(true);
  const [isLongPress, setIsLongPress] = useState(false);
  const [longPressTimer, setLongPressTimer] = useState(null);

  const micRef = useRef(null);
  const recognitionRef = useRef(null);
  const speechSynthesisRef = useRef(null);

  const {sendMicAIAssistantMutation} = useAISetting();

  useEffect(() => {
    // Initialize speech recognition
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition =
          window.SpeechRecognition || window.webkitSpeechRecognition;

      // Main recognition for processing commands
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onstart = () => {
        setIsListening(true);
      };

      /*recognitionRef.current.onresult = async (event) => {
        const transcript = event.results[0][0].transcript;
        setIsListening(false);
        setIsProcessing(true);

        try {
          const token = localStorage.getItem("token");
          const response = await fetch("/api/ai/assistant/chat", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              message: transcript,
              module: "general",
            }),
          });

          if (response.ok) {
            const data = await response.json();
            setResponse(data.response);
            setShowResponse(true);

            // Auto-speak the response if speech is enabled
            if (speechEnabled) {
              speakResponse(data.response);
            }
          } else {
            setResponse(
              "Sorry, I encountered an error processing your request.",
            );
            setShowResponse(true);
          }
        } catch (error) {
          console.error("Error:", error);
          setResponse("Sorry, there was a connection error.");
          setShowResponse(true);
        } finally {
          setIsProcessing(false);
        }
      };*/

      recognitionRef.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setIsListening(false);
        setIsProcessing(true);

        sendMicAIAssistantMutation.mutate(
            {
              message: transcript,
            },
            {
              onSuccess: (data) => {
                setResponse(data.reply);
                setShowResponse(true);

                if (speechEnabled) {
                  speakResponse(data.reply);
                }
                setIsProcessing(false);
              },
              onError: () => {
                setResponse(
                    'Sorry, I encountered an error processing your request.',
                );
                setShowResponse(true);
                setIsProcessing(false);
              },
            },
        );
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        setIsProcessing(false);

        let message = 'Speech recognition error. Please try again.';

        switch (event.error) {
          case 'not-allowed':
            message =
                'Microphone access denied. Please allow microphone permissions and try again.';
            break;
          case 'no-speech':
            message = 'No speech detected. Please try again.';
            break;
          case 'network':
            message =
                'Network error. Please check your internet connection and try again.';
            break;
          default:
            message = 'Speech recognition error. Please try again.';
            break;
        }

        setResponse(message);
        setShowResponse(true);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
        // Don’t reset response here, just stop listening
      };
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      if (speechSynthesisRef.current) {
        window.speechSynthesis.cancel();
      }
    };
  }, [speechEnabled]);

  const speakResponse = (text) => {
    if ('speechSynthesis' in window && speechEnabled) {
      // Cancel any ongoing speech
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1;
      utterance.volume = 0.8;

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      speechSynthesisRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    }
  };

  const startVoiceCommand = () => {
    console.log('🎯 startVoiceCommand called');

    if (!recognitionRef.current) {
      setResponse('Speech recognition not supported in this browser.');
      setShowResponse(true);
      return;
    }

    setResponse('');
    setShowResponse(false);
    setIsListening(true);

    // Configure for voice command session
    recognitionRef.current.continuous = false;
    recognitionRef.current.interimResults = false;
    recognitionRef.current.lang = 'en-US';

    try {
      recognitionRef.current.start();
      console.log('🎙️ Voice command listening STARTED');

      // Auto-timeout after 8 seconds to give user time to speak
      setTimeout(() => {
        if (isListening && recognitionRef.current) {
          console.log('⏰ Voice command timeout - stopping listening');
          recognitionRef.current.stop();
        }
      }, 8000);
    } catch (error) {
      console.error('❌ Failed to start voice command:', error);
      setIsListening(false);
    }
  };

  const toggleListening = () => {
    // Don't trigger voice if we're in drag mode
    if (isDragging || isLongPress) {
      return;
    }

    if (!recognitionRef.current) {
      setResponse('Speech recognition not supported in this browser.');
      setShowResponse(true);
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      startVoiceCommand();
    }
  };

  const toggleSpeech = () => {
    setSpeechEnabled(!speechEnabled);
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  const handleMouseDown = (e) => {
    e.preventDefault();

    // Start long press timer
    const timer = setTimeout(() => {
      setIsLongPress(true);
      setIsDragging(true);
      const rect = micRef.current.getBoundingClientRect();
      setDragOffset({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      });
    }, 300); // 300ms long press

    setLongPressTimer(timer);
  };

  const handleMouseMove = (e) => {
    if (isDragging) {
      e.preventDefault();
      e.stopPropagation();
      const newX = Math.max(
          0,
          Math.min(window.innerWidth - 80, e.clientX - dragOffset.x),
      );
      const newY = Math.max(
          0,
          Math.min(window.innerHeight - 80, e.clientY - dragOffset.y),
      );
      setPosition({x: newX, y: newY});
    }
  };

  const handleMouseUp = (e) => {
    if (isDragging) {
      e.preventDefault();
      e.stopPropagation();
    }

    // Clear long press timer
    if (longPressTimer) {
      clearTimeout(longPressTimer);
      setLongPressTimer(null);
    }

    // If it was a long press/drag, don't trigger click
    if (isLongPress) {
      setIsLongPress(false);
      setIsDragging(false);
      return;
    }

    // Otherwise, it's a regular click - trigger voice
    if (!isDragging) {
      toggleListening();
    }
  };

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove, {
        passive: false,
      });
      document.addEventListener('mouseup', handleMouseUp, {passive: false});
      // Prevent scrolling while dragging
      document.body.style.overflow = 'hidden';
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
        document.body.style.overflow = '';
      };
    }
  }, [isDragging, dragOffset]);

  // Handle touch events for mobile
  const handleTouchStart = (e) => {
    e.preventDefault();
    const touch = e.touches[0];

    // Start long press timer
    const timer = setTimeout(() => {
      setIsLongPress(true);
      setIsDragging(true);
      const rect = micRef.current.getBoundingClientRect();
      setDragOffset({
        x: touch.clientX - rect.left,
        y: touch.clientY - rect.top,
      });
    }, 300);

    setLongPressTimer(timer);
  };

  const handleTouchMove = (e) => {
    if (isDragging) {
      e.preventDefault();
      const touch = e.touches[0];
      const newX = Math.max(
          0,
          Math.min(window.innerWidth - 80, touch.clientX - dragOffset.x),
      );
      const newY = Math.max(
          0,
          Math.min(window.innerHeight - 80, touch.clientY - dragOffset.y),
      );
      setPosition({x: newX, y: newY});
    }
  };

  const handleTouchEnd = (e) => {
    e.preventDefault();

    // Clear long press timer
    if (longPressTimer) {
      clearTimeout(longPressTimer);
      setLongPressTimer(null);
    }

    // If it was a long press/drag, don't trigger click
    if (isLongPress) {
      setIsLongPress(false);
      setIsDragging(false);
      return;
    }

    // Otherwise, it's a regular tap - trigger voice
    toggleListening();
  };

  const closeResponse = () => {
    setShowResponse(false);
    setResponse('');
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  return (
      <>
        {/* Floating Mic Button */}
        <div
            ref={micRef}
            style={{
              position: 'fixed',
              left: position.x,
              top: position.y + 50,
              zIndex: 2000,
            }}
            className={`select-none ${isDragging ? 'cursor-grabbing' : 'cursor-pointer'}`}
            data-testid="floating-voice-assistant"
        >
          <div className="flex flex-col items-center space-y-2">
            {/* Main Mic Button */}
            <div className="relative">
              {/* Animated drag circle */}
              {isLongPress && (
                  <div className="absolute inset-0 w-16 h-16 rounded-full border-4 border-blue-300 animate-ping"/>
              )}

              <Button
                  size="lg"
                  className={`w-16 h-16 rounded-full shadow-lg transition-all duration-200 relative ${
                      isListening
                          ? 'bg-red-500 hover:bg-red-600 animate-pulse'
                          : isProcessing
                              ? 'bg-yellow-500 hover:bg-yellow-600'
                              : isDragging
                                  ? 'bg-blue-600 scale-110'
                                  : 'bg-blue-500 hover:bg-blue-600'
                  }`}
                  onMouseDown={handleMouseDown}
                  onMouseUp={handleMouseUp}
                  onTouchStart={handleTouchStart}
                  onTouchMove={handleTouchMove}
                  onTouchEnd={handleTouchEnd}
                  disabled={isProcessing}
                  data-testid="mic-button"
              >
                {isProcessing ? (
                    <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"/>
                ) : isListening ? (
                    <MicOff className="w-6 h-6 text-white"/>
                ) : isDragging ? (
                    <Move className="w-6 h-6 text-white"/>
                ) : (
                    <Mic className="w-6 h-6 text-white"/>
                )}
              </Button>

              {/* Speech Toggle */}
              <Button
                  size="sm"
                  variant="outline"
                  className="absolute -bottom-2 -right-2 w-6 h-6 rounded-full p-0"
                  onClick={toggleSpeech}
                  data-testid="speech-toggle"
              >
                {speechEnabled ? (
                    <Volume2 className="w-3 h-3"/>
                ) : (
                    <VolumeX className="w-3 h-3"/>
                )}
              </Button>
            </div>

            {/* Status Text */}
            {(isListening || isProcessing || isDragging) && (
                <div className="text-xs bg-black/75 text-white px-2 py-1 rounded-md">
                  {isDragging
                      ? 'Drag to move...'
                      : isListening
                          ? 'Listening...'
                          : 'Processing...'}
                </div>
            )}
          </div>
        </div>

        {/* Response Card */}
        {showResponse && response && (
            <Card
                style={{
                  position: 'fixed',
                  left: Math.min(position.x, window.innerWidth - 350),
                  top: position.y + 110,
                  zIndex: 999,
                  width: '320px',
                  maxHeight: '500px',
                }}
                className="shadow-xl border-2 border-blue-200"
                data-testid="response-card"
            >
              <CardContent className="p-4 relative">
                <Button
                    size="sm"
                    variant="ghost"
                    className="absolute top-2 right-2 h-6 w-6 p-0"
                    onClick={closeResponse}
                    data-testid="close-response"
                >
                  <X className="w-4 h-4"/>
                </Button>

                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                    🤖
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-900 leading-relaxed">
                      {response}
                    </p>
                    {isSpeaking && (
                        <div className="flex items-center space-x-1 mt-2 text-xs text-blue-600">
                          <Volume2 className="w-3 h-3 animate-pulse"/>
                          <span>Speaking...</span>
                        </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
        )}
      </>
  );
};

export default FloatingVoiceAssistant;
