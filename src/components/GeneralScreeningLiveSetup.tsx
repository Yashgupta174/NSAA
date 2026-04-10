import React, { useState } from 'react';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { ArrowLeft, Database, Upload, CheckCircle2, Users } from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner';

interface GeneralScreeningLiveSetupProps {
  onBack: () => void;
  onStartAnalysis: (targetImages: File[]) => void;
}

export function GeneralScreeningLiveSetup({
  onBack,
  onStartAnalysis,
}: GeneralScreeningLiveSetupProps) {
  const [targetImages, setTargetImages] = useState<File[]>([]);
  const [isStarting, setIsStarting] = useState(false);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length > 0) {
      setTargetImages((prev) => [...prev, ...files]);
      toast.success(`${files.length} image(s) added to dataset`);
    }
  };

  const handleStartAnalysis = async () => {
    if (targetImages.length === 0) {
      toast.error('Please upload at least one target image');
      return;
    }

    setIsStarting(true);
    toast.success('Starting AI analysis...');
    await new Promise((resolve) => setTimeout(resolve, 1500));
    onStartAnalysis(targetImages);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 relative overflow-hidden">
      {/* Animated background */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_40%,rgba(59,130,246,0.3),transparent_70%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(168,85,247,0.3),transparent_70%)]" />
        <div className="absolute inset-0 bg-grid-white/[0.05] bg-[size:50px_50px]" />
      </div>

      <div className="relative z-10 p-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8 max-w-6xl mx-auto"
        >
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={onBack} className="p-2 hover:bg-white/10 text-white">
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-500/20 rounded-xl border border-blue-400/30 backdrop-blur-sm">
                <Users className="h-7 w-7 text-blue-400" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">General Screening Setup</h1>
                <p className="text-blue-200">Live Feed Analysis Configuration</p>
              </div>
            </div>
          </div>
          <Badge className="bg-blue-500/30 text-blue-300 border border-blue-400/30 px-4 py-2">
            General Screening
          </Badge>
        </motion.div>

        {/* Progress Steps */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="max-w-6xl mx-auto mb-8"
        >
          <div className="flex items-center justify-center gap-4">
            {/* Step 1 - Completed */}
            <div className="flex items-center gap-2 px-6 py-3 bg-green-900/30 border border-green-500/50 rounded-full">
              <CheckCircle2 className="h-5 w-5 text-green-400" />
              <span className="text-green-300 font-medium">Step 1: Camera Setup</span>
            </div>

            {/* Connector */}
            <div className="w-12 h-0.5 bg-blue-400/30" />

            {/* Step 2 - Active */}
            <div className="flex items-center gap-2 px-6 py-3 bg-blue-900/50 border border-blue-500/50 rounded-full">
              <div className="w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center">
                <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
              </div>
              <span className="text-blue-300 font-medium">Step 2: Target Dataset</span>
            </div>
          </div>
        </motion.div>

        {/* Main Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="max-w-6xl mx-auto"
        >
          <Card className="bg-gray-800/50 backdrop-blur-sm border border-blue-500/30">
            <CardContent className="p-8">
              {/* Section Header */}
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-blue-500/20 rounded-lg">
                  <Database className="h-5 w-5 text-blue-400" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">Upload Target Dataset</h2>
                </div>
              </div>

              {/* Instructions Card */}
              <Card className="bg-blue-900/30 border border-blue-500/30 mb-8">
                <CardContent className="p-6">
                  <h3 className="font-medium text-white mb-3">Target Dataset Upload</h3>
                  <p className="text-blue-200 text-sm leading-relaxed">
                    Upload images of objects, faces, or patterns you want to detect in the video feed. The AI will use these images to identify similar targets.
                  </p>
                </CardContent>
              </Card>

              {/* Upload Area */}
              <div className="border-2 border-dashed border-blue-500/50 rounded-xl p-16 text-center bg-blue-900/10 hover:bg-blue-900/20 transition-colors">
                <div className="flex flex-col items-center">
                  <div className="p-4 bg-blue-500/20 rounded-2xl mb-6">
                    <Database className="h-16 w-16 text-blue-400" />
                  </div>
                  
                  <h3 className="text-xl font-medium text-white mb-2">Upload Target Images</h3>
                  <p className="text-blue-200 text-sm mb-8">JPG, PNG, or GIF files (Max 10MB each)</p>

                  {targetImages.length > 0 && (
                    <div className="mb-6 p-4 bg-green-900/30 border border-green-500/30 rounded-lg">
                      <p className="text-green-300 font-medium">
                        {targetImages.length} image{targetImages.length > 1 ? 's' : ''} uploaded
                      </p>
                    </div>
                  )}

                  <Button
                    asChild
                    className="bg-gray-700 hover:bg-gray-600 text-white px-8 py-6 text-base"
                  >
                    <label htmlFor="target-dataset-upload" className="cursor-pointer flex items-center gap-2">
                      <Upload className="h-5 w-5" />
                      Add Images
                    </label>
                  </Button>
                  <input
                    id="target-dataset-upload"
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={handleImageUpload}
                  />
                </div>
              </div>

              {/* Uploaded Images Preview */}
              {targetImages.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-6"
                >
                  <div className="grid grid-cols-6 gap-4">
                    {targetImages.map((file, index) => (
                      <div key={index} className="relative group">
                        <div className="aspect-square bg-gray-700/50 rounded-lg overflow-hidden border border-gray-600">
                          <img
                            src={URL.createObjectURL(file)}
                            alt={`Upload ${index + 1}`}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                          <p className="text-white text-xs text-center px-2 truncate">
                            {file.name}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Start Analysis Button */}
              <div className="mt-8 flex justify-end">
                <Button
                  onClick={handleStartAnalysis}
                  disabled={isStarting || targetImages.length === 0}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-12 py-6 text-lg"
                >
                  {isStarting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                      Starting...
                    </>
                  ) : (
                    'Start Analysis'
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
