import React, { useEffect, useState } from 'react';
import api from '../services/api';

const CultivationReport = () => {
  const [reportHtml, setReportHtml] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [crop, setCrop] = useState('');

  useEffect(() => {
    const generateReport = async () => {
      try {
        const payloadStr = localStorage.getItem('agrosense_cultivation_payload');
        if (!payloadStr) {
          setError("No crop data found. Please generate a prediction from the dashboard first.");
          setLoading(false);
          return;
        }

        const payload = JSON.parse(payloadStr);
        // Capitalize the crop name
        const capitalizedCrop = payload.crop ? payload.crop.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ') : '';
        setCrop(capitalizedCrop);

        const response = await api.post('/crop-plan', payload);
        
        if (response.data.plan_html) {
          setReportHtml(response.data.plan_html);
        } else {
          setError("Failed to generate report from AI.");
        }
      } catch (err) {
        console.error(err);
        setError("An error occurred while communicating with the AI server.");
      } finally {
        setLoading(false);
      }
    };

    generateReport();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center py-10 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="w-full max-w-4xl bg-white shadow-xl rounded-2xl overflow-hidden border border-gray-100">
        
        {/* Header Ribbon */}
        <div className="bg-gradient-to-r from-agro-green-800 to-accent-teal-700 text-white px-8 py-6 flex justify-between items-center print:hidden shadow-md">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">AI Cultivation Plan</h1>
            <p className="text-agro-green-100 mt-1">
              {crop ? `Tailored strategy for ${crop}` : 'Loading your specific parameters...'}
            </p>
          </div>
          <button 
            onClick={() => window.print()} 
            disabled={loading || error}
            className="btn-secondary flex items-center gap-2"
          >
            🖨️ Print PDF
          </button>
        </div>

        {/* Print Only Header */}
        <div className="hidden print:block border-b-2 border-gray-300 pb-4 mb-6 mt-4 mx-8">
           <h1 className="text-3xl font-bold text-gray-900">Agro Sense | AI Cultivation Plan</h1>
           <p className="text-lg text-gray-700">Crop Focus: <strong>{crop}</strong></p>
        </div>

        {/* Body Content */}
        <div className="p-8 md:p-12 min-h-[500px]">
          {loading && (
            <div className="flex flex-col items-center justify-center h-full text-agro-green-600 mt-20 space-y-4">
              <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-agro-green-700"></div>
              <p className="text-xl font-semibold animate-pulse">Our Master Agronomist AI is writing your report...</p>
            </div>
          )}

          {error && (
            <div className="bg-red-50 text-red-700 p-6 rounded-lg text-center border border-red-200 mt-10">
              <h3 className="text-xl font-bold mb-2">Error Generating Report</h3>
              <p>{error}</p>
            </div>
          )}

          {reportHtml && !loading && !error && (
            <div 
              className="prose prose-lg max-w-none text-gray-800 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: reportHtml }} 
            />
          )}
        </div>
        
        {/* Footer */}
        <div className="bg-gray-50 border-t border-gray-200 px-8 py-4 text-center text-sm text-gray-500">
          Generated automatically by Agro Sense ML & Llama-3 (Groq AI)
        </div>

      </div>
    </div>
  );
};

export default CultivationReport;
