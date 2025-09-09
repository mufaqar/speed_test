import React, { useState, useCallback } from 'react';
import { TestStatus } from './types';
import { measurePing, measureDownloadSpeed, measureUploadSpeed } from './services/speedTestService';
import SpeedGauge from './components/SpeedGauge';
import ResultCard from './components/ResultCard';
import { PingIcon, DownloadIcon, UploadIcon } from './components/icons';

const App: React.FC = () => {
  const [status, setStatus] = useState<TestStatus>(TestStatus.Idle);
  const [ping, setPing] = useState<number | null>(null);
  const [downloadSpeed, setDownloadSpeed] = useState<number>(0);
  const [uploadSpeed, setUploadSpeed] = useState<number>(0);

  const handleStartTest = useCallback(async () => {
    if (status !== TestStatus.Idle && status !== TestStatus.Finished && status !== TestStatus.Error) {
      return;
    }

    setStatus(TestStatus.Starting);
    setPing(null);
    setDownloadSpeed(0);
    setUploadSpeed(0);

    try {
      setStatus(TestStatus.Ping);
      const pingResult = await measurePing();
      setPing(pingResult);

      setStatus(TestStatus.Download);
      await measureDownloadSpeed(setDownloadSpeed);

      setStatus(TestStatus.Upload);
      await measureUploadSpeed(setUploadSpeed);
      
      setStatus(TestStatus.Finished);
    } catch (error) {
      console.error("Speed test failed:", error);
      setStatus(TestStatus.Error);
    }
  }, [status]);
  
  const handleReset = () => {
      setStatus(TestStatus.Idle);
      setPing(null);
      setDownloadSpeed(0);
      setUploadSpeed(0);
  }

  const isTesting = status !== TestStatus.Idle && status !== TestStatus.Finished && status !== TestStatus.Error;

  const getButtonText = () => {
    switch (status) {
      case TestStatus.Finished:
      case TestStatus.Error:
        return 'Test Again';
      case TestStatus.Idle:
        return 'GO';
      default:
        return status.toUpperCase() + '...';
    }
  };

  const currentSpeed = status === TestStatus.Download ? downloadSpeed : uploadSpeed;
  const showGauge = status === TestStatus.Download || status === TestStatus.Upload || status === TestStatus.Finished;


  return (
    <div className="bg-gradient-to-b from-gray-900 to-black text-white min-h-screen flex flex-col items-center justify-center p-4 overflow-hidden">
        <header className="absolute top-0 left-0 p-6">
            <h1 className="text-2xl font-bold tracking-wider text-cyan-300" style={{textShadow: '0 0 8px #22d3ee'}}>Cyber Speed Test</h1>
        </header>

        <main className="flex flex-col items-center justify-center w-full flex-grow relative">
            <div className="w-full max-w-2xl mx-auto z-10">
                <div className={`transition-opacity duration-500 ${showGauge ? 'opacity-100' : 'opacity-0'}`}>
                    <SpeedGauge status={status} speed={currentSpeed} />
                </div>
            </div>

            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-0">
                <div className={`w-96 h-96 bg-cyan-500 rounded-full mix-blend-screen filter blur-3xl opacity-20 animate-pulse ${isTesting ? 'animate-ping' : ''}`}></div>
                <div className={`w-96 h-96 bg-indigo-500 rounded-full mix-blend-screen filter blur-3xl opacity-20 animate-pulse animation-delay-3000`}></div>
            </div>
            
            <button
                onClick={isTesting ? undefined : (status === TestStatus.Idle ? handleStartTest : handleReset)}
                disabled={isTesting}
                className={`z-10 relative mt-[-60px] sm:mt-[-80px] w-48 h-48 sm:w-56 sm:h-56 rounded-full flex items-center justify-center text-3xl font-black tracking-widest border-4 transition-all duration-300
                ${isTesting 
                  ? 'bg-gray-700 border-gray-600 text-gray-400 cursor-not-allowed' 
                  : 'bg-cyan-500/10 border-cyan-400 text-cyan-300 hover:bg-cyan-400/20 hover:border-cyan-300 hover:text-white hover:shadow-[0_0_25px_rgba(34,211,238,0.5)]'}`}
            >
                {getButtonText()}
            </button>
        </main>

        <footer className="w-full max-w-4xl mx-auto p-4 z-10">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <ResultCard
                    icon={<PingIcon className="w-8 h-8"/>}
                    title="PING"
                    value={ping !== null ? ping : '-'}
                    unit="ms"
                />
                <ResultCard
                    icon={<DownloadIcon className="w-8 h-8"/>}
                    title="DOWNLOAD"
                    value={downloadSpeed > 0 ? downloadSpeed.toFixed(2) : '-'}
                    unit="Mbps"
                />
                <ResultCard
                    icon={<UploadIcon className="w-8 h-8"/>}
                    title="UPLOAD"
                    value={uploadSpeed > 0 ? uploadSpeed.toFixed(2) : '-'}
                    unit="Mbps"
                />
            </div>
             {status === TestStatus.Error && (
              <div className="text-center mt-4 text-red-400">
                An error occurred during the test. Please try again.
              </div>
            )}
        </footer>
    </div>
  );
};

export default App;
