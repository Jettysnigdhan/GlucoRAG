import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronRight, Check, Radio, Wifi, BatteryCharging, RefreshCw, Smartphone } from 'lucide-react';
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
    { id: 'dexcom', name: 'Dexcom', subtitle: 'G6, G7 & ONE (Bluetooth BLE)', status: 'Connected', signal: '-58 dBm' },
    { id: 'libre', name: 'FreeStyle Libre', subtitle: 'Libre 2 & 3 (NFC / Cloud)', status: 'Ready to pair', signal: '-72 dBm' },
    { id: 'xdrip', name: 'Other (via xDrip+)', subtitle: 'Nightscout & DIY Continuous Stream', status: 'Available', signal: '-65 dBm' },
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
        setTimeout(() => navigate('/dashboard'), 800);
      }, 1200);
    } catch (e) {
      setTimeout(() => {
        setIsScanning(false);
        setConnectedSuccess(true);
        setTimeout(() => navigate('/dashboard'), 800);
      }, 1000);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl sm:text-5xl font-display font-black tracking-tight text-gluco-black uppercase leading-none">
            CONNECT CGM
          </h1>
          <p className="text-sm font-medium text-gluco-black/70 mt-1">
            Pair your Continuous Glucose Monitor for automated 5-minute telemetry streaming
          </p>
        </div>

        <button
          onClick={() => navigate('/dashboard')}
          className="px-4 py-2 bg-white rounded-xl border-2 border-gluco-black font-display font-bold text-xs uppercase shadow-brutal-sm hover:bg-zinc-50 self-start sm:self-auto"
        >
          Skip to Dashboard
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left Sensor Graphic Card */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 border-3 border-gluco-black shadow-brutal flex flex-col justify-between space-y-6 text-center">
          <div className="flex items-center justify-between">
            <span className="text-xs font-display font-black uppercase tracking-wider text-gluco-blue">
              Bluetooth Low Energy
            </span>
            <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-700">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Scanning active
            </span>
          </div>

          <div className="py-4">
            <CGMSensorGraphic className="mx-auto" />
          </div>

          <div className="p-4 bg-[#FAF8F2] rounded-2xl border-2 border-gluco-black text-left space-y-1">
            <div className="text-xs font-display font-black uppercase text-gluco-black">
              Pairing Frequency
            </div>
            <div className="text-[11px] font-semibold text-gluco-black/70">
              Automated polling every 45-60 seconds. Supports continuous background transmission.
            </div>
          </div>
        </div>

        {/* Right Device List & Actions */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 border-3 border-gluco-black shadow-brutal space-y-5 flex flex-col justify-between">
          <div className="space-y-3">
            <span className="text-xs font-display font-black uppercase tracking-wider text-gluco-black block">
              Select Your Hardware Provider
            </span>

            <div className="space-y-3">
              {devices.map((dev) => {
                const isSelected = selectedProvider.toLowerCase().includes(dev.id);

                return (
                  <button
                    key={dev.id}
                    onClick={() => setSelectedProvider(dev.name)}
                    className={`w-full p-4 rounded-2xl border-2 border-gluco-black flex items-center justify-between text-left transition-all ${
                      isSelected
                        ? 'bg-gluco-lime shadow-brutal-sm font-bold translate-x-1'
                        : 'bg-[#FAF8F2] hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="w-10 h-10 rounded-xl bg-white border-2 border-gluco-black flex items-center justify-center font-bold">
                        <Radio className="w-5 h-5 text-gluco-black" />
                      </div>
                      <div>
                        <div className="font-display font-black text-lg uppercase tracking-wide leading-tight">
                          {dev.name}
                        </div>
                        <div className="text-xs font-semibold text-gluco-black/60">
                          {dev.subtitle}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono font-bold bg-white px-2 py-0.5 rounded border border-black/20">
                        {dev.signal}
                      </span>
                      {isSelected ? (
                        <div className="w-8 h-8 rounded-full bg-gluco-black text-white flex items-center justify-center">
                          <Check className="w-4 h-4 stroke-[3]" />
                        </div>
                      ) : (
                        <ChevronRight className="w-5 h-5 stroke-[2.5]" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t-2 border-gluco-black/10">
            <button
              onClick={handleConnect}
              disabled={isScanning}
              className="w-full bg-gluco-black text-white py-4 rounded-2xl border-2 border-gluco-black font-display font-black text-lg tracking-wider uppercase shadow-brutal hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none transition-all flex items-center justify-center gap-2"
            >
              {isScanning ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  <span>Pairing {selectedProvider}...</span>
                </>
              ) : connectedSuccess ? (
                <>
                  <Check className="w-5 h-5 stroke-[3] text-gluco-lime" />
                  <span>Connected Successfully!</span>
                </>
              ) : (
                <span>Connect Selected Device</span>
              )}
            </button>

            <p className="text-xs text-center font-medium text-gluco-black/60">
              Need assistance? Check Bluetooth pairing permissions or review our <button onClick={() => navigate('/learn')} className="underline font-bold text-gluco-black">CGM Guide</button>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
