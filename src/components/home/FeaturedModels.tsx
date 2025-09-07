
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight } from "lucide-react";
import ModelCard from "../models/ModelCard";
import { getModels as getUserModels } from "@/services/modelService";

const categories = [
  "Text Generation"
];

const FeaturedModels = () => {
  const [selectedCategory, setSelectedCategory] = useState("Text Generation");
  const [visibleModels, setVisibleModels] = useState<any[]>([]);
  const [isInView, setIsInView] = useState(false);
  
  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const element = document.getElementById('featured-models');
        if (element) {
          const rect = element.getBoundingClientRect();
          setIsInView(rect.top < window.innerHeight * 0.8);
        }
        ticking = false;
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll as any);
  }, []);
  
  useEffect(() => {
    const userModels = getUserModels().filter((m: any) => m.status === 'ready');
    const models = userModels.filter((m: any) => m.category === selectedCategory);
    setVisibleModels(models);
  }, [selectedCategory]);
  
  return (
    <section 
      id="featured-models"
      className="w-full py-24 bg-background relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        <div 
          className={`transition-all duration-700 transform ${
            isInView 
              ? "opacity-100 translate-y-0" 
              : "opacity-0 translate-y-10"
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-12">
            <div>
              <Badge variant="outline" className="mb-3">Your Ready Models</Badge>
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight">AI Models for Your Needs</h2>
              <p className="text-muted-foreground mt-2 max-w-md">
                Explore your ready-to-use assistants.
              </p>
            </div>
            
          </div>
        </div>
        
        {/* Category Filter */}
        <div 
          className={`transition-all duration-700 delay-200 transform ${
            isInView 
              ? "opacity-100 translate-y-0" 
              : "opacity-0 translate-y-10"
          }`}
        >
          <div className="mb-10 overflow-auto scrollbar-thin scrollbar-thumb-rounded-full scrollbar-track-transparent pb-4">
            <div className="flex space-x-2">
              {categories.map((category) => (
                <Button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  variant={selectedCategory === category ? "default" : "outline"}
                  className="rounded-full whitespace-nowrap"
                  size="sm"
                >
                  {category}
                </Button>
              ))}
            </div>
          </div>
        </div>
        
        {/* Models Grid */}
        {visibleModels.length > 0 && (
        <div 
          className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 transition-all duration-700 delay-400 transform ${
            isInView 
              ? "opacity-100 translate-y-0" 
              : "opacity-0 translate-y-10"
          }`}
        >
          {visibleModels.map((model, index) => (
            <ModelCard 
              key={model.id} 
              model={model} 
              delay={index * 100}
            />
          ))}
        </div>
        )}
      </div>
    </section>
  );
}

export default FeaturedModels;
