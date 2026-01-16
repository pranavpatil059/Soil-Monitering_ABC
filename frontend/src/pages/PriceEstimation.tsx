
import { BarChart, TrendingUp, LineChart, DollarSign } from 'lucide-react';
import Layout from '@/components/Layout';
import PriceCalculator from '@/components/PriceCalculator';
import RotatingCube from '@/components/RotatingCube';
import { useLanguage } from '@/contexts/LanguageContext';

const PriceEstimation = () => {
  const { t } = useLanguage();
  
  return (
    <Layout>
      <div className="min-h-screen w-full pt-20 pb-16 px-4 sm:px-6 lg:px-8 relative">
        <div className="absolute inset-0 z-0 opacity-5">
          <img 
            src="https://images.unsplash.com/photo-1503139739043-2a47d2f1fea1?w=1920&auto=format&fit=crop&q=20" 
            alt="Background" 
            className="w-full h-full object-cover"
          />
        </div>
        
        <div className="w-full max-w-7xl mx-auto relative z-10 h-full">
          <div className="text-center max-w-4xl mx-auto mb-12 animate-fade-in-down">
            <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
              {t('priceEstimation.title')}
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground">
              {t('priceEstimation.subtitle')}
            </p>
          </div>
          
          <div className="w-full space-y-8">
            <div className="animate-fade-in-left">
              <h2 className="text-3xl font-semibold mb-8 text-center">{t('priceEstimation.howItWorks')}</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                <div className="flex gap-6 p-6 bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300">
                  <div className="flex-shrink-0 w-14 h-14 rounded-full bg-gradient-to-r from-green-500 to-emerald-500 flex items-center justify-center text-white shadow-lg">
                    <TrendingUp className="h-7 w-7" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold mb-2">{t('priceEstimation.marketAnalysis')}</h3>
                    <p className="text-muted-foreground text-lg">
                      {t('priceEstimation.marketAnalysisDesc')}
                    </p>
                  </div>
                </div>
                
                <div className="flex gap-6 p-6 bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300">
                  <div className="flex-shrink-0 w-14 h-14 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500 flex items-center justify-center text-white shadow-lg">
                    <BarChart className="h-7 w-7" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold mb-2">{t('priceEstimation.resourceEvaluation')}</h3>
                    <p className="text-muted-foreground text-lg">
                      {t('priceEstimation.resourceEvaluationDesc')}
                    </p>
                  </div>
                </div>
                
                <div className="flex gap-6 p-6 bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300">
                  <div className="flex-shrink-0 w-14 h-14 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center text-white shadow-lg">
                    <LineChart className="h-7 w-7" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold mb-2">{t('priceEstimation.yieldPrediction')}</h3>
                    <p className="text-muted-foreground text-lg">
                      {t('priceEstimation.yieldPredictionDesc')}
                    </p>
                  </div>
                </div>
                
                <div className="flex gap-6 p-6 bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300">
                  <div className="flex-shrink-0 w-14 h-14 rounded-full bg-gradient-to-r from-orange-500 to-red-500 flex items-center justify-center text-white shadow-lg">
                    <DollarSign className="h-7 w-7" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold mb-2">{t('priceEstimation.priceRangeGeneration')}</h3>
                    <p className="text-muted-foreground text-lg">
                      {t('priceEstimation.priceRangeGenerationDesc')}
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="mt-8 p-6 rounded-2xl bg-gradient-to-r from-green-100 to-blue-100 border border-green-200 relative overflow-hidden shadow-lg">
                <div className="absolute right-0 top-0 w-24 h-24 opacity-50">
                  <RotatingCube />
                </div>
                <h3 className="text-xl font-semibold mb-3 text-green-800">{t('priceEstimation.didYouKnow')}</h3>
                <p className="text-green-700 text-lg">
                  {t('priceEstimation.profitTip')}
                </p>
              </div>
            </div>
            
          <div className="w-full min-h-[calc(100vh-200px)]">
            <div className="w-full max-w-none">
              <PriceCalculator />
            </div>
          </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default PriceEstimation;
