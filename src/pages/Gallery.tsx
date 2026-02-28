import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, MapPin, Users, ChevronLeft, ChevronRight } from 'lucide-react';

export default function Gallery() {
  const [selectedImage, setSelectedImage] = useState<number | null>(null);
  const [filter, setFilter] = useState('All');

  const filters = ['All', '2024', '2023', 'Workshops', 'Success Stories', 'Events'];

  const galleryItems = [
    {
      src: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=800',
      title: 'Classroom Session',
      category: '2024',
      date: 'Jan 15, 2024',
      location: 'Mumbai Center',
      attendees: 120,
    },
    {
      src: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800',
      title: 'Student Group Study',
      category: '2024',
      date: 'Jan 10, 2024',
      location: 'Study Hall',
      attendees: 45,
    },
    {
      src: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=800',
      title: 'Science Workshop',
      category: 'Workshops',
      date: 'Dec 20, 2023',
      location: 'Science Lab',
      attendees: 80,
    },
    {
      src: 'https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?w=800',
      title: 'Success Celebration',
      category: 'Success Stories',
      date: 'Dec 15, 2023',
      location: 'Main Auditorium',
      attendees: 250,
    },
    {
      src: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800',
      title: 'Career Fair',
      category: 'Events',
      date: 'Nov 25, 2023',
      location: 'Exhibition Center',
      attendees: 500,
    },
    {
      src: 'https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=800',
      title: 'JEE Toppers Felicitation',
      category: 'Success Stories',
      date: 'Nov 10, 2023',
      location: 'Conference Hall',
      attendees: 150,
    },
    {
      src: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?w=800',
      title: 'Online Learning Session',
      category: '2023',
      date: 'Oct 28, 2023',
      location: 'Virtual',
      attendees: 1000,
    },
    {
      src: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800',
      title: 'Faculty Meet',
      category: 'Events',
      date: 'Oct 15, 2023',
      location: 'Training Center',
      attendees: 60,
    },
  ];

  const filteredItems = filter === 'All' 
    ? galleryItems 
    : galleryItems.filter(item => item.category === filter);

  const handlePrev = () => {
    if (selectedImage !== null) {
      setSelectedImage(selectedImage === 0 ? filteredItems.length - 1 : selectedImage - 1);
    }
  };

  const handleNext = () => {
    if (selectedImage !== null) {
      setSelectedImage(selectedImage === filteredItems.length - 1 ? 0 : selectedImage + 1);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <h1 className="text-4xl lg:text-5xl font-bold text-white mb-4">
              Our Gallery
            </h1>
            <p className="text-lg text-emerald-100 max-w-2xl mx-auto">
              Glimpses of our journey, events, and the success stories we've been part of
            </p>
          </motion.div>
        </div>
      </section>

      {/* Filter Buttons */}
      <section className="py-8 bg-white shadow-sm sticky top-16 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap justify-center gap-3">
            {filters.map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-6 py-2 rounded-full font-medium transition-all ${
                  filter === f
                    ? 'bg-emerald-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery Grid */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            layout
            className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          >
            <AnimatePresence>
              {filteredItems.map((item, index) => (
                <motion.div
                  key={item.title}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.3 }}
                  className="group cursor-pointer"
                  onClick={() => setSelectedImage(index)}
                >
                  <div className="relative overflow-hidden rounded-2xl aspect-[4/3]">
                    <img
                      src={item.src}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                        <h3 className="font-semibold text-lg">{item.title}</h3>
                        <p className="text-sm text-white/80">{item.date}</p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      {/* Lightbox */}
      {selectedImage !== null && (
        <div className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center">
          <button
            onClick={() => setSelectedImage(null)}
            className="absolute top-4 right-4 w-12 h-12 bg-white/10 rounded-full flex items-center justify-center text-white hover:bg-white/20 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
          
          <button
            onClick={handlePrev}
            className="absolute left-4 w-12 h-12 bg-white/10 rounded-full flex items-center justify-center text-white hover:bg-white/20 transition-colors"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          
          <button
            onClick={handleNext}
            className="absolute right-4 w-12 h-12 bg-white/10 rounded-full flex items-center justify-center text-white hover:bg-white/20 transition-colors"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          <div className="max-w-5xl w-full mx-4">
            <img
              src={filteredItems[selectedImage].src}
              alt={filteredItems[selectedImage].title}
              className="w-full max-h-[70vh] object-contain rounded-lg"
            />
            <div className="mt-4 text-white text-center">
              <h3 className="text-xl font-semibold">{filteredItems[selectedImage].title}</h3>
              <div className="flex items-center justify-center space-x-6 mt-2 text-sm text-white/70">
                <span className="flex items-center space-x-1">
                  <Calendar className="w-4 h-4" />
                  <span>{filteredItems[selectedImage].date}</span>
                </span>
                <span className="flex items-center space-x-1">
                  <MapPin className="w-4 h-4" />
                  <span>{filteredItems[selectedImage].location}</span>
                </span>
                <span className="flex items-center space-x-1">
                  <Users className="w-4 h-4" />
                  <span>{filteredItems[selectedImage].attendees} attendees</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
