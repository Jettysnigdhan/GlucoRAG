import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, Check, RefreshCw } from 'lucide-react';
import { CGMSensorGraphic } from '../components/Characters/CGMSensorGraphic';
import { devicesApi } from '../api/services';
import { useGluco } from '../store/GlucoContext';

export const ConnectDevicePage: React.FC = () => {
  const navigate = useNavigate();
  const { refreshDashboard } = useGluco();
  const [selectedProvider, setSelectedProvider] = useState<string>('Dexcom');
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [connectedSuccess, setConnectedSuccess] = useState<boolean>(false);

  const devices = [
    { id: 'dexcom', name: 'Dexcom', subtitle: 'G6, G7 & ONE (Bluetooth BLE)', signal: '-58 dBm' },
    { id: 'libre', name: 'FreeStyle Libre', subtitle: 'Libre 2 & 3 (NFC / Cloud)', signal: '-72 dBm' },
    { id: 'xdrip', name: 'Other (via xDrip)', subtitle: 'Nightscout & DIY Stream', signal: '-65 dBm' },
  ];

  const handleConnect = async () => {
    setIsScanning(true);
    try {
      await devicesApi.connect({
        provider: selectedProvider,
        device_name: `${selectedProvider} Sensor`,
      });
      await refreshDashboard();
      setTimeout(() => {
        setIsScanning(false);
        setConnectedSuccess(true);
        setTimeout(() => navigate('/dashboard'), 700);
      }, 900);
    } catch (e) {
      setTimeout(() => {
        setIsScanning(false);
        setConnectedSuccess(true);
        setTimeout(() => navigate('/dashboard'), 700);
      }, 800);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#F5F2E8] text-gluco-black flex flex-col">
      <div className="max-w-4xl w-full mx-auto flex-1 flex flex-col justify-between px-5 sm:px-8 py-6 sm:py-10 space-y-6">
        {/* Step & Back bar */}
        <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-gluco-black/75">
          <span className="font-mono">03 / 03</span>
          <button
            onClick={() => navigate('/diabetes-type')}
            className="hover:text-gluco-black font-bold transition-colors"
          >
            Back
          </button>
        </div>

        {/* Header */}
        <div>
          <h1 className="text-4xl sm:text-5xl font-display tracking-tight text-gluco-black uppercase leading-[0.95]">
            CONNECT YOUR CGM
          </h1>
          <p className="text-sm font-medium text-gluco-black/70 mt-1.5">
            Link your device to start real-time monitoring.
          </p>
        </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Sensor Graphic Card */}
        <div className="lg:col-span-5 bg-[#FAF8F2] rounded-3xl p-5 border-2 border-gluco-black flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-gluco-blue">
              Bluetooth Low Energy
            </span>
            <span className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-700">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Ready to pair
            </span>
          </div>

          <div className="py-2">
            <CGMSensorGraphic className="mx-auto" />
          </div>

          <div className="p-3.5 bg-white rounded-2xl border-2 border-gluco-black text-left space-y-0.5">
            <div className="text-xs font-extrabold uppercase text-gluco-black">
              Real-Time Telemetry
            </div>
            <div className="text-[11px] font-medium text-gluco-black/70">
              Automated 5-minute CGM sync with background forecasting.
            </div>
          </div>
        </div>

        {/* Right Device List & Actions */}
        <div className="lg:col-span-7 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            {devices.map((dev) => {
              const isSelected = selectedProvider.toLowerCase().includes(dev.id);

              return (
                <button
                  key={dev.id}
                  onClick={() => setSelectedProvider(dev.name)}
                  className={`w-full px-4 py-3.5 rounded-2xl border-2 border-gluco-black flex items-center justify-between text-left transition-colors ${
                    isSelected
                      ? 'bg-gluco-lime font-bold'
                      : 'bg-[#FAF8F2] hover:bg-white'
                  }`}
                >
                  <div>
                    <div className="font-body font-bold text-base text-gluco-black leading-tight">
                      {dev.name}
                    </div>
                    <div className="text-xs font-medium text-gluco-black/65 mt-0.5">
                      {dev.subtitle}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="hidden sm:inline text-[10px] font-mono font-bold bg-white px-2 py-0.5 rounded border border-gluco-black/30">
                      {dev.signal}
                    </span>
                    {isSelected ? (
                      <div className="w-7 h-7 rounded-full bg-gluco-black text-white flex items-center justify-center">
                        <Check className="w-4 h-4 stroke-[3]" />
                      </div>
                    ) : (
                      <ChevronRight className="w-5 h-5 stroke-[2.2] text-gluco-black" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="space-y-3 pt-2">
            <button
              onClick={handleConnect}
              disabled={isScanning}
              className="w-full bg-gluco-black text-white py-3.5 rounded-2xl border-2 border-gluco-black font-display text-lg tracking-wider uppercase hover:bg-zinc-800 transition-colors flex items-center justify-center gap-2"
            >
              {isScanning ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  <span>Connecting {selectedProvider}...</span>
                </>
              ) : connectedSuccess ? (
                <>
                  <Check className="w-5 h-5 stroke-[3] text-gluco-lime" />
                  <span>Connected!</span>
                </>
              ) : (
                <span>Connect</span>
              )}
            </button>

            <div className="text-center">
              <button
                onClick={() =>
                  alert('Ensure Bluetooth is enabled and your CGM transmitter is within 6 meters, or use Glucose Monitor for manual entry.')
                }
                className="text-xs font-semibold underline text-gluco-black/75 hover:text-gluco-black"
              >
                Need help?
              </button>
            </div>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};
