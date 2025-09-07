
import { useState, useEffect } from "react";
import ModelCard from "@/components/models/ModelCard";
import { Skeleton } from "@/components/ui/skeleton";
import { RefreshCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getModels as getUserModels } from "@/services/modelService";

interface ModelsListProps {
  isLoading: boolean;
  category: string;
  sortBy: string;
  searchQuery: string;
}

const ModelsList = ({ isLoading, category, sortBy, searchQuery }: ModelsListProps) => {
  const [models, setModels] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  
  // Filter and sort models when filters change
  useEffect(() => {
    setPage(1);
    
    // Only show user-created models scoped to current user
    const userModels = getUserModels();
    let allModels = userModels.filter((model: any) => model.status === 'ready');
    
    // Apply category filter
    if (category && category !== "all") {
      allModels = allModels.filter(model => model.category === category);
    }
    
    // Apply search query
    if (searchQuery) {
      allModels = allModels.filter(model => 
        model.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        model.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    // Sorting removed per requirements
    
    setModels(allModels);
    setHasMore(allModels.length > 6);
  }, [category, sortBy, searchQuery]);
  
  // Load more models
  const loadMore = () => {
    setPage(prev => prev + 1);
    // In a real app, you would fetch more models here
    setHasMore(false);
  };
  
  // Show loading skeletons
  if (isLoading) {
    return (
      <div>
        <div className="flex justify-between items-center mb-6">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array(6).fill(0).map((_, index) => (
            <div key={index} className="rounded-lg overflow-hidden border border-border">
              <Skeleton className="h-48 w-full" />
              <div className="p-5 space-y-3">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <div className="flex justify-between pt-2">
                  <Skeleton className="h-5 w-16" />
                  <Skeleton className="h-5 w-12" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }
  
  // Show message if no models match filters
  if (models.length === 0) {
    return (
      <div className="text-center py-12">
        <h3 className="text-xl font-medium mb-2">No models found</h3>
        <p className="text-muted-foreground mb-6">
          Try changing your search or filter criteria
        </p>
        <Button 
          variant="outline"
          onClick={() => window.location.href = "/models"}
          className="gap-2"
        >
          <RefreshCcw className="h-4 w-4" />
          Reset filters
        </Button>
      </div>
    );
  }
  
  // Determine how many models to show based on pagination
  const displayedModels = models.slice(0, page * 6);
  
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <p className="text-sm text-muted-foreground">
          Showing <span className="font-medium text-foreground">{displayedModels.length}</span> of <span className="font-medium text-foreground">{models.length}</span> models
        </p>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {displayedModels.map((model, index) => (
          <ModelCard 
            key={model.id} 
            model={model} 
            delay={Math.min(index * 50, 300)}
          />
        ))}
      </div>
      
      {hasMore && (
        <div className="mt-10 text-center">
          <Button 
            variant="outline" 
            size="lg" 
            onClick={loadMore}
            className="px-8"
          >
            Load More Models
          </Button>
        </div>
      )}
    </div>
  );
};

export default ModelsList;
