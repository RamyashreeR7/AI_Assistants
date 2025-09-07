
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Header from "@/components/layout/Header";
 
import { Button } from "@/components/ui/button";

const About = () => {
  // Set page title
  useEffect(() => {
    document.title = "AIMarket - About Us";
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <section className="py-24">
          <div className="container max-w-3xl mx-auto px-4 text-center">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">About</h1>
            <p className="text-lg text-muted-foreground">
              Create domain-specific AI assistants without writing code. Describe your use case, click create, and start chatting.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
};

export default About;
