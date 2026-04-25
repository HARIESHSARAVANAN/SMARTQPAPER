import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../services/api";
import { toast } from "react-hot-toast";

interface Question {
  id: number;
  question_text: string;
  marks: number;
  unit_number: number;
}

interface Section {
  section_name: string;
  questions: Question[];
}

interface PreviewData {
  exam_id: number;
  exam_name: string;
  template_type: string;
  total_marks: number;
  duration: number;
  sections: Section[];
}

export default function StudentExamAttempt() {

  const { id } = useParams();
  const navigate = useNavigate();

  const [exam, setExam] = useState<PreviewData | null>(null);
  const [sections, setSections] = useState<Section[]>([]);
  const [loading, setLoading] = useState(true);
  const [examStarted, setExamStarted] = useState(false);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<{ [key: number]: string }>({});
  const [selectedOption, setSelectedOption] = useState<{ [key: number]: string }>({});

  const [timeLeft, setTimeLeft] = useState(0);
  const [violations, setViolations] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const submittingRef = useRef(false);

  const [activeTab, setActiveTab] = useState<'text' | 'code' | 'image' | 'voice'>('text');
  const [codeAnswers, setCodeAnswers] = useState<{ [key: number]: string }>({});
  const [images, setImages] = useState<{ [key: number]: string }>({});
  const [isRecording, setIsRecording] = useState(false);
  const [audioUrls, setAudioUrls] = useState<{ [key: number]: string }>({});
  const [voiceTranscripts, setVoiceTranscripts] = useState<{ [key: number]: string }>({});

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const speechRecognitionRef = useRef<any>(null);

  const answersRef = useRef(answers);
  const codeAnswersRef = useRef(codeAnswers);
  const imagesRef = useRef(images);
  const voiceTranscriptsRef = useRef(voiceTranscripts);
  const finalizedVoiceRef = useRef<{ [key: number]: string }>({});

  useEffect(() => { answersRef.current = answers; }, [answers]);
  useEffect(() => { codeAnswersRef.current = codeAnswers; }, [codeAnswers]);
  useEffect(() => { imagesRef.current = images; }, [images]);
  useEffect(() => { voiceTranscriptsRef.current = voiceTranscripts; }, [voiceTranscripts]);

  const timerRef = useRef<number | null>(null);
  const isUploadingRef = useRef(false);
  const isManualStopRef = useRef(false);

  const MAX_VIOLATIONS = 5;
  const COOLDOWN = 5000;
  const lastViolation = useRef(0);

  const questions = sections.flatMap(s => s.questions);

  const getSectionName = (index: number) => {

    let count = 0;

    for (const section of sections) {

      const start = count;
      const end = count + section.questions.length;

      if (index >= start && index < end) {
        return section.section_name;
      }

      count = end;
    }

    return "";
  };

  // ================= VIOLATION =================

  const registerViolation = () => {

    const now = Date.now();

    if (submittingRef.current) return;
    if (now - lastViolation.current < COOLDOWN) return;

    lastViolation.current = now;

    setViolations(prev => {

      const newCount = prev + 1;

      if (newCount >= MAX_VIOLATIONS) {
        toast.error("Too many violations. Exam submitted.");
        autoSubmitExam();
      } else {
        toast.error(`Violation detected (${newCount}/${MAX_VIOLATIONS})`);
      }

      return newCount;
    });
  };

  const enterFullscreen = () => {
    const el = document.documentElement;
    if (el.requestFullscreen) {
      el.requestFullscreen();
    }
  };

  const startExam = () => {
    setExamStarted(true);
    enterFullscreen();
  };

  // ================= FETCH EXAM =================

  const fetchExam = async () => {

    try {

      const res = await API.get(`/exams/${id}/preview`);
      const data: PreviewData = res.data;

      setExam(data);
      setSections(data.sections);
      setTimeLeft(data.duration * 60);

    } catch (err: any) {

      toast.error(err?.response?.data?.detail || "Failed to load exam");

    } finally {

      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExam();
  }, [id]);

  // ================= TIMER =================

  useEffect(() => {

    if (!examStarted) return;

    timerRef.current = window.setInterval(() => {

      setTimeLeft(prev => {

        if (prev <= 1) {

          if (timerRef.current) clearInterval(timerRef.current);

          autoSubmitExam();
          return 0;
        }

        return prev - 1;
      });

    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };

  }, [examStarted]);

  const formatTime = (sec: number) => {

    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;

    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  // ================= PROCTORING =================

  useEffect(() => {

    if (!examStarted) return;

    const onVisibility = () => {
      if (document.hidden && !isUploadingRef.current) {
        registerViolation();
      }
    };

    const onBlur = () => {
      setTimeout(() => {
        if (!document.hasFocus() && !isUploadingRef.current) {
          registerViolation();
        }
      }, 300);
    };

    const onFocus = () => {
      setTimeout(() => {
        isUploadingRef.current = false;
      }, 500);
    };

    const onFullscreen = () => {
      if (!document.fullscreenElement) {
        registerViolation();
        setTimeout(() => enterFullscreen(), 500);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {

      if ((e.ctrlKey && e.key === "c") || (e.ctrlKey && e.key === "v")) {
        e.preventDefault();
        registerViolation();
      }

      if (e.key === "PrintScreen") {
        registerViolation();
      }

    };

    const onRightClick = (e: MouseEvent) => e.preventDefault();

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("blur", onBlur);
    window.addEventListener("focus", onFocus);
    document.addEventListener("fullscreenchange", onFullscreen);
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("contextmenu", onRightClick);

    return () => {

      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("fullscreenchange", onFullscreen);
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("contextmenu", onRightClick);

    };

  }, [examStarted]);

  // ================= ANSWERS =================

  const handleAnswerChange = (id: number, val: string) => {
    setAnswers(prev => ({ ...prev, [id]: val }));
  };

  const handleOptionChange = (id: number, val: string) => {
    setSelectedOption(prev => ({ ...prev, [id]: val }));
  };

  // ================= MEDIA LOGIC =================

  useEffect(() => {
    setActiveTab('text');
  }, [currentIndex]);

  const handleImageUpload = (id: number, e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setImages(prev => ({ ...prev, [id]: base64String }));
      };
      reader.readAsDataURL(file);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const audioUrl = URL.createObjectURL(audioBlob);
        setAudioUrls(prev => ({ ...prev, [questions[currentIndex].id]: audioUrl }));
        stream.getTracks().forEach(t => t.stop());
      };

      recorder.start();
      setIsRecording(true);
      isManualStopRef.current = false;

      // Start Browser Speech-to-Text
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        
        const activeQId = questions[currentIndex].id;
        finalizedVoiceRef.current[activeQId] = voiceTranscriptsRef.current[activeQId] || "";

        recognition.onresult = (event: any) => {
          let finalSegment = "";
          let interimSegment = "";
          
          for (let i = event.resultIndex; i < event.results.length; i++) {
            if (event.results[i].isFinal) {
              finalSegment += event.results[i][0].transcript + " ";
            } else {
              interimSegment += event.results[i][0].transcript + " ";
            }
          }
          
          if (finalSegment) {
             finalizedVoiceRef.current[activeQId] += finalSegment;
          }

          const currentDisplay = finalizedVoiceRef.current[activeQId] + interimSegment;
          setVoiceTranscripts(prev => ({ ...prev, [activeQId]: currentDisplay.trim() }));
        };

        recognition.onend = () => {
          // If the browser stops it automatically (e.g., due to silence)
          if (!isManualStopRef.current) {
             try {
                recognition.start();
             } catch (e) {
                // Ignore if it throws an error while trying to restart
             }
          } else {
             setIsRecording(false);
          }
        };

        recognition.start();
        speechRecognitionRef.current = recognition;
      } else {
        toast.error("Speech recognition is not supported in this browser. Please use Chrome or Edge.");
      }

    } catch (err) {
      toast.error("Microphone access denied or unavailable.");
      setIsRecording(false);
    }
  };

  const stopRecording = () => {
    isManualStopRef.current = true;
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
    if (speechRecognitionRef.current) {
      speechRecognitionRef.current.stop();
    }
  };


  // ================= PREPARE ANSWERS =================

  const prepareAnswers = () => {

    const finalAnswers: { question_id: number; answer_text: string }[] = [];

    questions.forEach(q => {

      const textAns = answersRef.current[q.id]?.trim() || "";
      const codeAns = codeAnswersRef.current[q.id]?.trim() || "";
      const imgAns = imagesRef.current[q.id] || "";
      const voiceAns = voiceTranscriptsRef.current[q.id]?.trim() || "";

      if (textAns || codeAns || imgAns || voiceAns) {
        finalAnswers.push({
          question_id: q.id,
          answer_text: JSON.stringify({
            text: textAns,
            code: codeAns,
            image: imgAns,
            voiceTranscript: voiceAns
          })
        });
      } else {
        finalAnswers.push({
          question_id: q.id,
          answer_text: "nil"
        });
      }

    });

    return finalAnswers;
  };

  // ================= NAVIGATION =================

  const nextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
    }
  };

  const prevQuestion = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  };

  const jumpToQuestion = (i: number) => {
    setCurrentIndex(i);
  };

  // ================= SUBMIT =================

  const submitExam = async () => {

    if (submitting) return;

    if (!confirmSubmit) {
       setConfirmSubmit(true);
       toast("Click Submit Exam again to confirm your submission.", { icon: "⚠️" });
       setTimeout(() => setConfirmSubmit(false), 3000); // 3 second window to confirm
       return;
    }

    setSubmitting(true);
    submittingRef.current = true;
    isUploadingRef.current = true; // disable blur violations during the actual API push Wait time
    
    if (!confirmSubmit) {
       // Only reset after a slight delay so window focus returns
       setTimeout(() => {
           isUploadingRef.current = false;
       }, 500);
       return;
    }

    setSubmitting(true);

    const finalAnswers = prepareAnswers();

    try {

      await API.post(`/student/exams/${id}/submit`, {
        answers: finalAnswers
      });

      toast.success("Exam submitted");
      isUploadingRef.current = false;
      submittingRef.current = false;
      navigate("/student/dashboard");

    } catch (e: any) {

      toast.error(`Submission failed: ${e?.response?.data?.detail || e.message}`);
      setSubmitting(false);
      submittingRef.current = false;
      isUploadingRef.current = false;

    }

  };

  const autoSubmitExam = async () => {

    if (submittingRef.current) return;

    setSubmitting(true);
    submittingRef.current = true;
    isUploadingRef.current = true;

    const finalAnswers = prepareAnswers();

    try {

      await API.post(`/student/exams/${id}/submit`, {
        answers: finalAnswers
      });

      toast.success("Exam auto submitted");
      isUploadingRef.current = false;
      submittingRef.current = false;
      navigate("/student/dashboard");

    } catch (e: any) {

      toast.error(`Auto submission failed: ${e?.response?.data?.detail || e.message}`);
      setSubmitting(false);
      submittingRef.current = false;
      isUploadingRef.current = false;

    }

  };

  if (loading) return <div style={{ padding: "40px" }}>Loading exam...</div>;
  if (!exam) return <div style={{ padding: "40px" }}>Exam unavailable</div>;

  if (!examStarted) {

    return (

      <div style={{ maxWidth: "600px", margin: "100px auto", background: "var(--bg-card)", padding: "40px", borderRadius: "16px", boxShadow: "0 10px 30px rgba(0,0,0,0.5)", border: "1px solid rgba(255,255,255,0.05)", textAlign: "center" }}>

        <h1 style={{ color: "var(--text-primary)", marginBottom: "10px", fontSize: "28px" }}>{exam.exam_name}</h1>
        <h3 style={{ color: "var(--accent-primary)", fontWeight: 600, letterSpacing: "1px", textTransform: "uppercase", fontSize: "14px", marginBottom: "30px" }}>Exam Instructions</h3>

        <div style={{ background: "rgba(15,23,42,0.5)", borderRadius: "12px", padding: "24px", textAlign: "left", color: "var(--text-muted)", fontSize: "15px", lineHeight: "1.8" }}>
          <ul style={{ listStyleType: "none", padding: 0, margin: 0 }}>
            <li style={{ marginBottom: "12px" }}>✅ Exam runs in fullscreen mode.</li>
            <li style={{ marginBottom: "12px" }}>⚠️ No tab switching or minimizing allowed.</li>
            <li style={{ marginBottom: "12px" }}>🚫 No copy / paste operations.</li>
            <li style={{ marginBottom: "12px" }}>👁️ Screen recording & screenshots monitored.</li>
            <li style={{ marginBottom: "12px" }}>❌ Maximum 5 violations allowed before auto-submit.</li>
            <li>⏳ Exam will auto submit when time ends.</li>
          </ul>
        </div>

        <button
          className="premium-btn"
          onClick={startExam}
          style={{
            marginTop: "35px",
            padding: "14px 40px",
            background: "linear-gradient(135deg, var(--accent-secondary) 0%, var(--accent-dark) 100%)",
            color: "var(--bg-primary)",
            border: "none",
            borderRadius: "8px",
            fontSize: "16px",
            fontWeight: 700,
            cursor: "pointer",
            boxShadow: "0 4px 15px rgba(212, 175, 55, 0.2)"
          }}
        >
          🚀 Start Exam
        </button>

      </div>
    );
  }

  const currentQuestion = questions[currentIndex];

  const hasOR = /\bOR\b/i.test(currentQuestion.question_text);
  const splitQuestion = hasOR
    ? currentQuestion.question_text.split(/\bOR\b/i)
    : [];

  return (

    <div style={{ padding: "40px", maxWidth: "1200px", margin: "0 auto" }}>

      <style>{`
        .media-tab-btn {
          padding: 8px 16px;
          border-radius: 8px;
          border: 1px solid transparent;
          background: transparent;
          color: var(--text-secondary);
          cursor: pointer;
          font-weight: 600;
          font-size: 14px;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .media-tab-btn:hover {
          color: var(--text-primary);
          background: rgba(255,255,255,0.05);
        }
        .media-tab-active {
          background: rgba(251, 191, 36, 0.1) !important;
          color: var(--accent-primary) !important;
          border-color: rgba(251, 191, 36, 0.3) !important;
        }
        .code-textarea {
          width: 100%;
          box-sizing: border-box;
          min-height: 200px;
          padding: 16px;
          border-radius: 8px;
          background: var(--bg-primary);
          color: var(--success);
          font-family: 'Fira Code', Consolas, monospace;
          border: 1px solid var(--border-color);
          outline: none;
          line-height: 1.5;
          font-size: 14px;
          resize: vertical;
        }
        .code-textarea:focus {
          border-color: var(--accent-primary);
          box-shadow: 0 0 0 2px rgba(251, 191, 36, 0.1);
        }
        .text-answer-box {
          width: 100%;
          box-sizing: border-box;
          min-height: 180px;
          padding: 16px;
          border-radius: 8px;
          border: 1px solid var(--border-color);
          background: rgba(15, 23, 42, 0.5);
          color: var(--text-primary);
          font-size: 15px;
          outline: none;
          resize: vertical;
          line-height: 1.6;
        }
        .text-answer-box:focus {
          border-color: var(--accent-primary);
        }
        @keyframes pulse-record {
          0% { transform: scale(1); box-shadow: 0 0 0 0 rgba(220, 38, 38, 0.4); }
          70% { transform: scale(1.05); box-shadow: 0 0 0 10px rgba(220, 38, 38, 0); }
          100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(220, 38, 38, 0); }
        }
        .record-btn-active {
          animation: pulse-record 1.5s infinite;
          background: var(--danger-dark) !important;
        }
      `}</style>


      <div style={{ textAlign: "center", marginBottom: "30px" }}>

        <h2>{exam.exam_name}</h2>

        <p>
          Template: {exam.template_type} | Total Marks: {exam.total_marks}
        </p>

        <div style={{ fontWeight: 600 }}>
          Time Remaining: {formatTime(timeLeft)}
        </div>

        <div style={{ color: "var(--danger)", fontWeight: 600 }}>
          Violations: {violations}/{MAX_VIOLATIONS}
        </div>

      </div>

      <div style={{ display: "flex", gap: "30px" }}>

        <div style={{
          flex: 3,
          background: "var(--bg-card)",
          padding: "30px",
          borderRadius: "12px",
          boxShadow: "0 6px 18px rgba(0,0,0,0.08)"
        }}>

          <h3>
            {getSectionName(currentIndex)} — Question {currentIndex + 1} / {questions.length}
          </h3>

          {!hasOR && (
            <p style={{ marginTop: "15px" }}>
              {currentQuestion.question_text}
            </p>
          )}

          {hasOR && (

            <div style={{ marginTop: "20px" }}>

              <label style={{ display: "block", marginBottom: "10px" }}>

                <input
                  type="radio"
                  checked={selectedOption[currentQuestion.id] === "A"}
                  onChange={() => handleOptionChange(currentQuestion.id, "A")}
                />

                {" "}Option A — {splitQuestion[0]}

              </label>

              <label style={{ display: "block" }}>

                <input
                  type="radio"
                  checked={selectedOption[currentQuestion.id] === "B"}
                  onChange={() => handleOptionChange(currentQuestion.id, "B")}
                />

                {" "}Option B — {splitQuestion[1]}

              </label>

            </div>

          )}

          {/* ================= INPUT TABS ================= */}
          <div style={{ display: 'flex', gap: '8px', marginTop: '25px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '12px' }}>
            <button
              onClick={() => setActiveTab('text')}
              className={`media-tab-btn ${activeTab === 'text' ? 'media-tab-active' : ''}`}
            >
              📝 Text
            </button>
            <button
              onClick={() => setActiveTab('code')}
              className={`media-tab-btn ${activeTab === 'code' ? 'media-tab-active' : ''}`}
            >
              💻 Code
            </button>
            <button
              onClick={() => setActiveTab('image')}
              className={`media-tab-btn ${activeTab === 'image' ? 'media-tab-active' : ''}`}
            >
              🖼️ Image
            </button>
            <button
              onClick={() => setActiveTab('voice')}
              className={`media-tab-btn ${activeTab === 'voice' ? 'media-tab-active' : ''}`}
            >
              🎤 Voice
            </button>
          </div>

          <div style={{ marginTop: '20px' }}>

            {/* TEXT ANSWER */}
            {activeTab === 'text' && (
              <textarea
                className="text-answer-box"
                value={answers[currentQuestion.id] || ""}
                onChange={(e) => handleAnswerChange(currentQuestion.id, e.target.value)}
                placeholder="Write your text answer here..."
              />
            )}

            {/* CODE SNIPPET */}
            {activeTab === 'code' && (
              <div>
                <div style={{ color: 'var(--text-secondary)', fontSize: '13px', marginBottom: '8px', fontWeight: 600 }}>
                  Code Editor (Frontend Draft Only)
                </div>
                <textarea
                  className="code-textarea"
                  value={codeAnswers[currentQuestion.id] || ""}
                  onChange={(e) => setCodeAnswers(p => ({ ...p, [currentQuestion.id]: e.target.value }))}
                  placeholder="// Enter your code snippet here..."
                />
              </div>
            )}

            {/* IMAGE UPLOAD */}
            {activeTab === 'image' && (
              <div style={{ padding: '30px', border: '1px dashed var(--border-color)', borderRadius: '8px', textAlign: 'center', background: 'rgba(15,23,42,0.3)' }}>
                <div style={{ color: 'var(--text-secondary)', fontSize: '13px', marginBottom: '16px', fontWeight: 600 }}>
                  Upload Output or Diagram (Frontend Draft Only)
                </div>
                <input
                  type="file"
                  accept="image/png, image/jpeg"
                  onClick={() => { isUploadingRef.current = true; }}
                  onChange={(e) => handleImageUpload(currentQuestion.id, e)}
                  style={{ color: 'var(--text-muted)' }}
                />
                {images[currentQuestion.id] && (
                  <div style={{ marginTop: '20px' }}>
                    <img
                      src={images[currentQuestion.id]}
                      alt="Uploaded Diagram"
                      style={{ maxWidth: '100%', maxHeight: '350px', borderRadius: '8px', border: '1px solid var(--border-color)', boxShadow: '0 4px 12px rgba(0,0,0,0.2)' }}
                    />
                  </div>
                )}
              </div>
            )}

            {/* VOICE ANSWER */}
            {activeTab === 'voice' && (
              <div style={{ padding: '40px 20px', border: '1px dashed var(--border-color)', borderRadius: '8px', textAlign: 'center', background: 'rgba(15,23,42,0.3)' }}>
                <div style={{ color: 'var(--text-secondary)', fontSize: '13px', marginBottom: '24px', fontWeight: 600 }}>
                  Record Verbal Explanation (Frontend Draft Only)
                </div>
                {!isRecording ? (
                  <button
                    onClick={startRecording}
                    style={{ padding: '12px 24px', background: '#2563eb', color: '#fff', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '15px' }}
                  >
                    ▶️ Start Recording
                  </button>
                ) : (
                  <button
                    onClick={stopRecording}
                    className="record-btn-active"
                    style={{ padding: '12px 24px', color: '#fff', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '15px' }}
                  >
                    ⏹ Stop Recording
                  </button>
                )}

                {audioUrls[currentQuestion.id] && !isRecording && (
                  <div style={{ marginTop: '30px', background: 'var(--bg-primary)', padding: '15px', borderRadius: '12px', display: 'inline-block', width: '100%', maxWidth: '400px' }}>
                    <audio
                      src={audioUrls[currentQuestion.id]}
                      controls
                      style={{ width: '100%', height: '40px' }}
                    />
                  </div>
                )}

                {(voiceTranscripts[currentQuestion.id] || isRecording) ? (
                  <div style={{ marginTop: '20px', textAlign: 'left', background: 'rgba(0,0,0,0.2)', padding: '20px', borderRadius: '12px', border: '1px solid rgba(251, 191, 36, 0.2)' }}>
                     <div style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '12px', fontWeight: 600 }}>Live Speech Transcript (Editable Fallback):</div>
                     <textarea 
                        value={voiceTranscripts[currentQuestion.id] || ""}
                        onChange={(e) => setVoiceTranscripts(prev => ({...prev, [currentQuestion.id]: e.target.value}))}
                        className="text-answer-box" 
                        style={{ minHeight: '100px', background: 'rgba(15,23,42,0.6)', border: '1px solid rgba(255,255,255,0.05)', fontSize: '15px', color: 'var(--success)' }}
                        placeholder="Listening for Voice... If your browser doesn't automatically type here, you can manually type out your explanation."
                     />
                  </div>
                ) : null}
              </div>
            )}

          </div>

          <p style={{ marginTop: "15px", color: 'var(--accent-primary)', fontWeight: 600 }}>
            Marks: {currentQuestion.marks}
          </p>

          <div style={{ display: "flex", justifyContent: "space-between", marginTop: "25px" }}>

            <button onClick={prevQuestion}>Previous</button>

            <button onClick={nextQuestion}>Next</button>

          </div>

          <button
            onClick={submitExam}
            style={{
              marginTop: "30px",
              background: confirmSubmit ? "var(--success)" : "var(--danger)",
              color: "var(--text-primary)",
              padding: "12px 24px",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: 600
            }}
          >
            {submitting ? "Submitting..." : (confirmSubmit ? "Click Again to Confirm" : "Submit Exam")}
          </button>

        </div>

        <div style={{
          flex: 1,
          background: "var(--bg-card)",
          padding: "20px",
          borderRadius: "10px",
          boxShadow: "0 6px 18px rgba(0,0,0,0.08)"
        }}>

          <h4>Questions</h4>

          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(4,1fr)",
            gap: "10px",
            marginTop: "15px"
          }}>

            {questions.map((q, i) => {

              const answered = (answers[q.id] && answers[q.id].trim() !== "") || 
                               (codeAnswers[q.id] && codeAnswers[q.id].trim() !== "") || 
                               images[q.id] || 
                               (voiceTranscripts[q.id] && voiceTranscripts[q.id].trim() !== "");

              return (

                <button
                  key={q.id}
                  onClick={() => jumpToQuestion(i)}
                  style={{
                    padding: "10px",
                    background: answered ? "var(--success)" : "var(--danger)",
                    color: "var(--text-primary)",
                    border: "none",
                    borderRadius: "6px",
                    cursor: "pointer"
                  }}
                >
                  {i + 1}
                </button>
              );
            })}

          </div>

        </div>

      </div>

    </div>
  );
}