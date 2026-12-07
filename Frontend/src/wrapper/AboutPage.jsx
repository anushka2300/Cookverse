import { ChefHat, Camera, Upload, Users, Shield, ArrowRight, CheckCircle, Target, Award } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
const About = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: <Camera className="w-6 h-6" />,
      title: "Smart Recipe Detection",
      description: "Advanced AI analyzes your dish photos to provide accurate recipe recommendations and cooking instructions."
    },
    {
      icon: <Upload className="w-6 h-6" />,
      title: "Community Showcase",
      description: "Share your culinary creations with fellow cooking enthusiasts and build your culinary portfolio."
    },
    {
      icon: <Users className="w-6 h-6" />,
      title: "Expert Network",
      description: "Connect with experienced chefs and home cooks to learn new techniques and get personalized advice."
    }
  ];

  const values = [
    {
      icon: <Target className="w-8 h-8" />,
      title: "Innovation",
      description: "Leveraging cutting-edge AI technology to revolutionize how people discover and share recipes."
    },
    {
      icon: <Shield className="w-8 h-8" />,
      title: "Quality",
      description: "Ensuring every recipe recommendation meets our high standards for accuracy and reliability."
    },
    {
      icon: <Award className="w-8 h-8" />,
      title: "Community",
      description: "Building a supportive environment where culinary passion and expertise can flourish."
    }
  ];

  const benefits = [
    "Instant recipe identification from any dish photo",
    "Access to a curated community of cooking enthusiasts",
    "Personalized recommendations based on your preferences",
    "Professional-grade recipe database with detailed instructions",
    "Secure platform with privacy-focused design",
    "Regular updates with new features and improvements"
  ];

  return (
    <div className="page-section">
      <section className="hero-panel py-16 sm:py-20">
        <div className="site-container">
          <div className="mx-auto max-w-3xl text-center">
            <p className="eyebrow">About Cookverse</p>
            <h1 className="mt-4 text-4xl font-semibold leading-tight tracking-tight text-stone-950 sm:text-5xl">
              Transforming Culinary Discovery Through
              <span className="text-orange-700"> AI Technology</span>
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-stone-600 sm:text-lg">
              Cookverse is a professional platform that combines artificial intelligence with community-driven
              content to help users identify recipes from dish photos and share their culinary creations.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <button onClick={() => navigate('/')} className="button-primary">
                Get Started
              </button>
              <a href="#features" className="button-secondary">Explore features</a>
            </div>
          </div>
        </div>
      </section>


      <section id="about" className="site-container py-14 sm:py-20">
        <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-stone-900 sm:text-3xl">Cooking knowledge, made easier to share</h2>
              <p className="mt-5 leading-7 text-stone-600">
                Founded with the vision of democratizing culinary knowledge, Cookverse serves as a bridge
                between technology and traditional cooking wisdom. Our platform enables users to discover
                recipes through image recognition while fostering a community of passionate food enthusiasts.
              </p>
              <p className="mt-4 leading-7 text-stone-600">
                We believe that cooking is both an art and a science, and our mission is to make culinary
                exploration accessible, educational, and enjoyable for everyone, regardless of their skill level.
              </p>
              <div className="mt-6 space-y-3">
                {benefits.slice(0, 3).map((benefit) => (
                  <div key={benefit} className="flex items-start gap-3">
                    <CheckCircle className="mt-0.5 size-5 shrink-0 text-orange-600" />
                    <span className="text-sm leading-6 text-stone-700">{benefit}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="content-card grid min-h-64 place-items-center bg-orange-50 p-8 text-center">
              <div>
                <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-white text-orange-700 shadow-soft"><ChefHat size={34} /></span>
                <p className="mt-5 text-lg font-semibold text-stone-900">Discover. Cook. Share.</p>
                <p className="mt-2 max-w-sm text-sm leading-6 text-stone-600">Turn inspiration into a meal, then pass the recipe along.</p>
              </div>
            </div>
          </div>
      </section>

      <section id="features" className="border-y border-stone-200 bg-white py-14 sm:py-20">
        <div className="site-container">
          <div className="mb-9 text-center">
            <p className="eyebrow">What you can do</p>
            <h2 className="mt-2 text-2xl font-semibold text-stone-900 sm:text-3xl">A little more inspiration for every meal</h2>
            <p className="mx-auto mt-3 max-w-2xl text-base leading-7 text-stone-600">
              Discover how Cookverse combines advanced technology with user-centric design
              to deliver a seamless culinary experience.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {features.map((feature) => (
              <article key={feature.title} className="content-card p-6">
                <div className="mb-5 grid size-11 place-items-center rounded-xl bg-orange-50 text-orange-700">
                  {feature.icon}
                </div>
                <h3 className="text-lg font-semibold text-stone-900">{feature.title}</h3>
                <p className="mt-2 text-sm leading-6 text-stone-600">{feature.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="values" className="site-container py-14 sm:py-20">
          <div className="mb-9 text-center">
            <p className="eyebrow">Our principles</p>
            <h2 className="mt-2 text-2xl font-semibold text-stone-900 sm:text-3xl">What guides the experience</h2>
            <p className="mx-auto mt-3 max-w-2xl text-base leading-7 text-stone-600">
              The principles that guide our development and shape our commitment to the culinary community.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {values.map((value) => (
              <article key={value.title} className="content-card p-6 text-center">
                <div className="mx-auto mb-5 grid size-14 place-items-center rounded-2xl bg-orange-50 text-orange-700">
                  {value.icon}
                </div>
                <h3 className="text-lg font-semibold text-stone-900">{value.title}</h3>
                <p className="mt-2 text-sm leading-6 text-stone-600">{value.description}</p>
              </article>
            ))}
          </div>
      </section>

      <section className="site-container pb-14 sm:pb-20">
          <div className="content-card grid gap-8 bg-stone-900 p-6 text-white sm:p-10 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="eyebrow text-orange-300">Come cook with us</p>
              <h2 className="mt-2 text-2xl font-semibold sm:text-3xl">Ready to find a new favorite?</h2>
              <p className="mt-3 leading-7 text-stone-300">
                Our platform is designed for both culinary enthusiasts and professionals who value
                accuracy, community, and innovation in their cooking journey.
              </p>
            </div>
            <div className="lg:justify-self-end">
              <p className="mb-4 text-sm leading-6 text-stone-300">Explore community recipes or generate cooking ideas from a photo.</p>
              <Link to="/" className="button-primary inline-flex items-center">
                Explore recipes
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
      </section>

    </div>
  );
};

export default About;