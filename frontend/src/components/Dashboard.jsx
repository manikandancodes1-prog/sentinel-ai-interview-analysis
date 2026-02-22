import React, { useRef, useEffect, useState } from 'react';
import { Camera, Activity, Brain, Mic, XCircle, MessageSquare, Download } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';


const INTERVIEW_QUESTIONS = [
    "Tell me about yourself and your background.",
    "Why do you want to work with our organization?",
    "What are your greatest professional strengths?",
    "Describe a challenging situation and how you handled it.",
    "Where do you see yourself in five years?"
];

const Dashboard = () => {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const audioCanvasRef = useRef(null);
    const [socket, setSocket] = useState(null);
    const [analysis, setAnalysis] = useState({ emotion: "Waiting...", confidence: 0, stress_level: "Low" });
    const [chartData, setChartData] = useState([]);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [finalReport, setFinalReport] = useState(null);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [transcript, setTranscript] = useState("");

    // 1. WebSocket & Audio Visualization Setup
    useEffect(() => {
        const ws = new WebSocket("ws://127.0.0.1:8000/ws/analyze");
        setSocket(ws);

        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            setAnalysis(data);
            setChartData(prev => [...prev, { 
                time: new Date().toLocaleTimeString([], { second: '2-digit' }), 
                confidence: data.confidence 
            }].slice(-50));
        };

        let audioContext, analyser, animationId;
        navigator.mediaDevices.getUserMedia({ video: true, audio: true })
            .then((stream) => {
                if (videoRef.current) videoRef.current.srcObject = stream;
                audioContext = new (window.AudioContext || window.webkitAudioContext)();
                const source = audioContext.createMediaStreamSource(stream);
                analyser = audioContext.createAnalyser();
                analyser.fftSize = 128;
                source.connect(analyser);
                const dataArray = new Uint8Array(analyser.frequencyBinCount);

                const draw = () => {
                    if (!audioCanvasRef.current) return;
                    const canvas = audioCanvasRef.current;
                    const ctx = canvas.getContext('2d');
                    analyser.getByteFrequencyData(dataArray);
                    ctx.clearRect(0, 0, canvas.width, canvas.height);
                    const barWidth = (canvas.width / dataArray.length) * 2.5;
                    let x = 0;
                    for (let i = 0; i < dataArray.length; i++) {
                        const barHeight = (dataArray[i] / 255) * canvas.height;
                        ctx.fillStyle = `rgb(0, ${dataArray[i] + 100}, 255)`;
                        ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);
                        x += barWidth + 2;
                    }
                    animationId = requestAnimationFrame(draw);
                };
                draw();
            });

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SpeechRecognition) {
            const recognition = new SpeechRecognition();
            recognition.continuous = true;
            recognition.interimResults = true;
            recognition.lang = 'en-US';
            recognition.onresult = (event) => {
                let currentTranscript = "";
                for (let i = event.resultIndex; i < event.results.length; i++) {
                    currentTranscript += event.results[i][0].transcript;
                }
                setTranscript(currentTranscript);
            };
            recognition.start();
        }

        return () => {
            ws.close();
            if (animationId) cancelAnimationFrame(animationId);
            if (audioContext) audioContext.close();
        };
    }, []);

    useEffect(() => {
        const interval = setInterval(() => {
            if (socket?.readyState === WebSocket.OPEN && videoRef.current) {
                const canvas = canvasRef.current;
                const context = canvas.getContext('2d');
                context.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
                socket.send(JSON.stringify({ image: canvas.toDataURL('image/jpeg', 0.5) }));
            }
        }, 500);
        return () => clearInterval(interval);
    }, [socket]);

    const nextQuestion = () => {
        setCurrentQuestionIndex(prev => (prev + 1) % INTERVIEW_QUESTIONS.length);
        setTranscript("");
    };

    const handleStopSession = () => {
        const avgConfidence = chartData.length > 0 
            ? (chartData.reduce((acc, curr) => acc + curr.confidence, 0) / chartData.length).toFixed(1)
            : 0;
        setFinalReport({
            averageConfidence: avgConfidence,
            overallPerformance: avgConfidence > 75 ? "Excellent" : avgConfidence > 50 ? "Good" : "Needs Improvement",
            primaryEmotion: analysis.emotion
        });
        setIsModalOpen(true);
    };

    const downloadPDF = async () => {
        const reportElement = document.getElementById('final-report-modal');
        if (!reportElement) return;

        try {
            const canvas = await html2canvas(reportElement, {
                backgroundColor: '#0a0a0a',
                scale: 2,
                useCORS: true,
                logging: false,
                onclone: (clonedDoc) => {
                    const modal = clonedDoc.getElementById('final-report-modal');
                    modal.style.backgroundColor = '#0a0a0a';
                    const texts = modal.querySelectorAll('span, h2, p');
                    texts.forEach(t => t.style.color = '#ffffff');
                }
            });

            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('p', 'mm', 'a4');
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

            pdf.addImage(imgData, 'PNG', 0, 10, pdfWidth, pdfHeight);
            pdf.save(`Sentinel_AI_Report_${new Date().getTime()}.pdf`);
        } catch (error) {
            console.error("Critical PDF Error:", error);
            alert("PDF Rendering Failed. Try using Chrome or Edge browser.");
        }
    };

    return (
        <div className="min-h-screen bg-[#050505] text-white p-6 md:p-12 font-sans overflow-x-hidden">
            {/* Header */}
            <div className="flex justify-between items-center mb-10">
                <div>
                    <h1 className="text-3xl font-black tracking-tighter uppercase">Sentinel<span className="text-cyan-400">AI</span></h1>
                    <p className="text-gray-500 text-[10px] uppercase font-mono tracking-widest mt-1">Real-time Analysis v1.0</p>
                </div>
                <button onClick={handleStopSession} className="px-6 py-2 bg-red-500/10 border border-red-500/30 text-red-500 rounded-full font-bold text-[10px] uppercase hover:bg-red-500 hover:text-white transition-all flex items-center gap-2 group">
                    <XCircle size={14} className="group-hover:rotate-90 transition-transform" /> Terminate Session
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                    <div className="p-6 bg-gradient-to-r from-cyan-900/20 to-purple-900/20 border border-white/10 rounded-3xl backdrop-blur-md">
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest flex items-center gap-2">
                                <MessageSquare size={12} /> Interview Question
                            </span>
                            <span className="text-[10px] text-gray-500 font-mono">{currentQuestionIndex + 1} / {INTERVIEW_QUESTIONS.length}</span>
                        </div>
                        <h3 className="text-xl font-medium text-white mb-4 italic">"{INTERVIEW_QUESTIONS[currentQuestionIndex]}"</h3>
                        <button onClick={nextQuestion} className="px-4 py-1.5 bg-white/10 hover:bg-white/20 border border-white/10 rounded-full text-[10px] font-bold uppercase transition-all">Next Question →</button>
                    </div>

                    <div className="relative bg-black rounded-3xl overflow-hidden border border-white/10 aspect-video shadow-2xl">
                        <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover grayscale-[20%]" />
                        <canvas ref={canvasRef} width="640" height="480" className="hidden" />
                    </div>

                    <div className="p-6 bg-white/5 border border-white/10 rounded-3xl">
                        <canvas ref={audioCanvasRef} width="800" height="60" className="w-full h-12 opacity-50 mb-4" />
                        <div className="p-4 bg-black/40 border border-white/5 rounded-2xl min-h-[80px]">
                            <p className="text-[10px] text-gray-500 uppercase font-bold mb-2 flex items-center gap-2">
                                <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse"></span> Live Transcription (EN)
                            </p>
                            <p className="text-sm text-gray-300 leading-relaxed font-mono italic">{transcript || "Waiting for your response..."}</p>
                        </div>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="p-8 bg-white/5 border border-white/10 rounded-3xl">
                        <div className="flex items-center gap-2 text-cyan-400 mb-6 font-mono text-[10px] font-bold uppercase">
                            <Brain size={18} /> Emotion Engine
                        </div>
                        <h2 className="text-6xl font-black tracking-tighter mb-4">{analysis.emotion}</h2>
                        <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                            <div className="bg-cyan-400 h-full transition-all duration-500" style={{ width: `${analysis.confidence}%` }}></div>
                        </div>
                        <p className="text-right text-[10px] mt-2 text-gray-500 font-mono">CONFIDENCE: {analysis.confidence}%</p>
                    </div>

                    <div className="p-8 bg-white/5 border border-white/10 rounded-3xl">
                        <div className="flex items-center gap-2 text-purple-500 mb-4 font-mono text-[10px] font-bold uppercase">
                            <Activity size={18} /> Stress Metric
                        </div>
                        <h2 className="text-4xl font-bold tracking-tight">{analysis.stress_level}</h2>
                    </div>

                    <div className="p-6 bg-white/5 border border-white/10 rounded-3xl h-64">
                        <p className="text-[10px] text-cyan-400 uppercase font-bold mb-6 text-center tracking-widest font-mono">Performance Graph</p>
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={chartData.slice(-15)}>
                                <Line type="monotone" dataKey="confidence" stroke="#22d3ee" strokeWidth={3} dot={false} />
                                <YAxis hide domain={[0, 100]} />
                                <Tooltip contentStyle={{ backgroundColor: '#000', border: 'none', color: '#fff' }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/95 backdrop-blur-2xl z-50 flex items-center justify-center p-6">
                    <div id="final-report-modal" style={{ backgroundColor: '#0a0a0a', border: '1px solid rgba(255,255,255,0.1)' }} className="p-10 rounded-[40px] max-w-md w-full text-center shadow-2xl">
                        <div style={{ backgroundColor: 'rgba(34, 211, 238, 0.1)', border: '1px solid rgba(34, 211, 238, 0.3)' }} className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Activity style={{ color: '#22d3ee' }} size={40} />
                        </div>
                        <h2 style={{ color: '#ffffff' }} className="text-3xl font-black mb-2 tracking-tighter uppercase">Interview Analysis</h2>
                        <p style={{ color: '#6b7280' }} className="text-[10px] font-mono mb-8 tracking-widest uppercase">Sentinel Systems Report</p>
                        <div className="space-y-4 mb-10 text-left">
                            <div style={{ backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.05)' }} className="flex justify-between p-5 rounded-2xl">
                                <span style={{ color: '#9ca3af' }} className="text-[10px] font-bold uppercase tracking-widest">Avg. Confidence</span>
                                <span style={{ color: '#22d3ee' }} className="text-2xl font-black">{finalReport?.averageConfidence}%</span>
                            </div>
                            <div style={{ backgroundColor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.05)' }} className="flex justify-between p-5 rounded-2xl">
                                <span style={{ color: '#9ca3af' }} className="text-[10px] font-bold uppercase tracking-widest">Verdict</span>
                                <span style={{ color: '#c084fc' }} className="text-xl font-black uppercase">{finalReport?.overallPerformance}</span>
                            </div>
                        </div>
                        <div className="space-y-3">
                            <button onClick={downloadPDF} style={{ backgroundColor: '#06b6d4', color: '#000000' }} className="w-full py-5 rounded-2xl font-black uppercase tracking-widest text-xs hover:opacity-90 transition-all flex items-center justify-center gap-2">
                                <Download size={16} /> Download PDF Report
                            </button>
                            <button onClick={() => window.location.reload()} style={{ backgroundColor: 'rgba(255,255,255,0.05)', color: '#ffffff', border: '1px solid rgba(255,255,255,0.1)' }} className="w-full py-5 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-white/10 transition-all">
                                Start New Session
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;