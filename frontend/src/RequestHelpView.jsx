import React, { useRef, useEffect, useCallback } from "react";

function RequestHelpView({ helpText, setHelpText, selectedCategory, botReply, setBotReply, setView }) {
  const textareaRef = useRef(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  }, []);

  const generateDirectionsHelp = useCallback((text) => {
    if (!text.trim()) return "Please describe where you need to go. Example: 'How do I get from XYZ Hospital to ABC School?'";
    
    const lowerText = text.toLowerCase();
    let response = "📍 Directions:\n\n";
    
    // Parse the text to understand origin and destination
    if ((lowerText.includes('from') && lowerText.includes('to')) || lowerText.includes('how do i get')) {
      response += "Great! Let me help you navigate:\n\n";
      response += "🚶 Walking Route: Use Google Maps or local maps app for real-time navigation\n";
      response += "🚌 Public Transport: Check local bus routes and schedules\n";
      response += "🚗 Driving: Enable GPS navigation in Google Maps or Apple Maps\n";
      response += "⏱️ Estimated Time: Usually 15-45 mins depending on distance\n\n";
      response += "💡 Pro Tips:\n• Leave early to avoid traffic\n• Check weather conditions\n• Have a backup route in mind";
    } else if (lowerText.includes('near') || lowerText.includes('close to') || lowerText.includes('around')) {
      response += "Looking for places nearby?\n\n";
      response += "🗺️ Search for:\n• Restaurants, shops, or services on Google Maps\n";
      response += "• Filter by distance and ratings\n";
      response += "• Check current hours and reviews\n";
      response += "• Call ahead if needed";
    } else {
      response += "I can help with directions!\n\n";
      response += "Tell me:\n1. Where you're starting from\n2. Where you want to go\n3. Your preferred travel method (walk/bus/car)\n\n";
      response += "I'll provide step-by-step guidance!";
    }
    
    return response;
  }, []);

  const generateFormsHelp = useCallback((text) => {
    if (!text.trim()) return "Please paste the form or describe which form you need help with.";
    
    const lowerText = text.toLowerCase();
    let response = "📋 Form Assistance:\n\n";
    
    if (lowerText.includes('visa') || lowerText.includes('passport') || lowerText.includes('government')) {
      response += "Official Form Guidance:\n\n";
      response += "📄 Important Documents Needed:\n";
      response += "• Identity proof (Aadhaar/PAN/Passport)\n";
      response += "• Address proof (Utility bill/Rental agreement)\n";
      response += "• Recent photographs\n\n";
      response += "✍️ Fill carefully:\n• Use CAPITAL LETTERS where mentioned\n• Don't use correction fluid - apply fresh form if error\n";
      response += "• Ensure all fields are complete\n• Attach docs in proper order";
    } else if (lowerText.includes('application') || lowerText.includes('admission') || lowerText.includes('job')) {
      response += "Application Form Help:\n\n";
      response += "✅ Step-by-step:\n";
      response += "1. Read all instructions carefully first\n";
      response += "2. Fill personal details accurately\n";
      response += "3. Add qualifications and experience\n";
      response += "4. Attach required documents\n";
      response += "5. Review before submitting\n";
      response += "6. Keep a copy for your records";
    } else if (lowerText.includes('online') || lowerText.includes('digital') || lowerText.includes('website')) {
      response += "Online Form Help:\n\n";
      response += "🌐 Quick Steps:\n";
      response += "1. Create a new account if required\n";
      response += "2. Use genuine email and phone\n";
      response += "3. Fill all required fields (*)\n";
      response += "4. Double-check information\n";
      response += "5. Click Submit\n";
      response += "6. Save confirmation details";
    } else {
      response += "Form Filling Guide:\n\n";
      response += "📝 General Tips:\n";
      response += "• Read instructions first\n";
      response += "• Use clear, legible handwriting (or type)\n";
      response += "• Don't leave blank important fields\n";
      response += "• Sign where required\n";
      response += "• Attach documents properly";
    }
    
    return response;
  }, []);

  const generateTranslationHelp = useCallback((text) => {
    if (!text.trim()) return "Please provide the text you want translated and mention the target language.";
    
    const lowerText = text.toLowerCase();
    let response = "🌍 Translation Help:\n\n";
    
    if (lowerText.includes('tamil') || lowerText.includes('hindi') || lowerText.includes('telugu') || 
        lowerText.includes('kannada') || lowerText.includes('marathi') || lowerText.includes('gujarati')) {
      response += "Indian Language Translation:\n\n";
      response += "Available languages: Tamil, Hindi, Telugu, Kannada, Marathi, Gujarati, Bengali, Urdu\n\n";
      response += "📱 Tools to use:\n";
      response += "• Google Translate (free, accurate)\n";
      response += "• Microsoft Translator\n";
      response += "• Local app for better regional dialects\n\n";
      response += "Paste your text and select:\n• Source language\n• Target language\n• Get instant translation";
    } else if (lowerText.includes('english') || lowerText.includes('spanish') || lowerText.includes('french') ||
               lowerText.includes('german') || lowerText.includes('chinese')) {
      response += "International Language Translation:\n\n";
      response += "Common translations: English, Spanish, French, German, Chinese, Japanese, Korean\n\n";
      response += "🔄 Best Practices:\n";
      response += "• Use Google Translate for quick translation\n";
      response += "• For documents, use professional translators\n";
      response += "• Context matters - idioms don't translate literally";
    } else if (lowerText.includes('sentence') || lowerText.includes('word') || lowerText.includes('phrase')) {
      response += "Text Translation:\n\n";
      response += "Just paste your text and I'll help:\n";
      response += "• Single words\n";
      response += "• Phrases\n";
      response += "• Full sentences\n";
      response += "• Entire paragraphs\n\n";
      response += "Specify which language you need it translated to!";
    } else {
      response += "Translation Service Guide:\n\n";
      response += "What you need to provide:\n";
      response += "1. Text to translate\n";
      response += "2. Source language (if not obvious)\n";
      response += "3. Target language\n\n";
      response += "I'll provide accurate translation for you!";
    }
    
    return response;
  }, []);

  const generateAcademicHelp = useCallback((text) => {
    if (!text.trim()) return "What subject or topic would you like help with? Example: 'Explain quadratic equations' or 'Help with essay on climate change'";
    
    const lowerText = text.toLowerCase();
    let response = "📚 Academic Help:\n\n";
    
    if (lowerText.includes('math') || lowerText.includes('equation') || lowerText.includes('algebra') || 
        lowerText.includes('geometry') || lowerText.includes('calculus')) {
      response += "Mathematics Tutoring:\n\n";
      response += "📐 What I can help with:\n";
      response += "• Algebra, Geometry, Trigonometry\n";
      response += "• Equations and formulas\n";
      response += "• Problem-solving step-by-step\n";
      response += "• Practice problems with solutions\n\n";
      response += "💡 Learning Strategy:\n";
      response += "1. Understand the concept\n";
      response += "2. Learn the formula\n";
      response += "3. Practice with examples\n";
      response += "4. Solve similar problems";
    } else if (lowerText.includes('science') || lowerText.includes('physics') || lowerText.includes('chemistry') || 
               lowerText.includes('biology')) {
      response += "Science Education:\n\n";
      response += "🔬 Topics covered:\n";
      response += "• Physics (Motion, Energy, Electricity)\n";
      response += "• Chemistry (Elements, Reactions, Bonds)\n";
      response += "• Biology (Cells, Organisms, Evolution)\n\n";
      response += "📖 How I'll help:\n";
      response += "• Explain concepts clearly\n";
      response += "• Provide real-world examples\n";
      response += "• Answer specific questions\n";
      response += "• Help with experiments";
    } else if (lowerText.includes('essay') || lowerText.includes('writing') || lowerText.includes('english') ||
               lowerText.includes('literature')) {
      response += "Language & Literature Help:\n\n";
      response += "✍️ I can assist with:\n";
      response += "• Essay writing structure\n";
      response += "• Grammar and punctuation\n";
      response += "• Literature analysis\n";
      response += "• Reading comprehension\n\n";
      response += "📝 Essay Tips:\n";
      response += "1. Introduction with thesis\n";
      response += "2. Supporting paragraphs\n";
      response += "3. Evidence and examples\n";
      response += "4. Strong conclusion";
    } else if (lowerText.includes('history') || lowerText.includes('geography') || lowerText.includes('social')) {
      response += "Social Studies Help:\n\n";
      response += "🌍 Subjects covered:\n";
      response += "• History and historical events\n";
      response += "• Geography and maps\n";
      response += "• Social studies and civics\n";
      response += "• Culture and traditions\n\n";
      response += "📚 Study approach:\n";
      response += "• Key dates and events\n";
      response += "• Important figures\n";
      response += "• Cause and effect relationships";
    } else {
      response += "Academic Tutoring:\n\n";
      response += "Tell me:\n";
      response += "1. Subject (Math, Science, English, History, etc.)\n";
      response += "2. Specific topic or question\n";
      response += "3. Your grade/level\n\n";
      response += "I'll explain concepts clearly with examples!";
    }
    
    return response;
  }, []);

  const generateSupportHelp = useCallback((text) => {
    if (!text.trim()) return "I'm here to listen. Share what's on your mind.";
    
    const lowerText = text.toLowerCase();
    let response = "💙 Emotional Support:\n\n";
    
    if (lowerText.includes('stress') || lowerText.includes('anxiety') || lowerText.includes('worried') ||
        lowerText.includes('anxious')) {
      response += "Dealing with Stress & Anxiety:\n\n";
      response += "🧘 Calming Techniques:\n";
      response += "• Deep breathing (4-7-8 technique)\n";
      response += "• Meditation or mindfulness\n";
      response += "• Physical exercise\n";
      response += "• Talk to someone you trust\n\n";
      response += "✅ What helps:\n";
      response += "• Identify the source of stress\n";
      response += "• Break problems into manageable parts\n";
      response += "• Set realistic expectations\n";
      response += "• Take breaks regularly\n\n";
      response += "Remember: You're not alone. Many people feel this way.";
    } else if (lowerText.includes('sad') || lowerText.includes('depression') || lowerText.includes('down') ||
               lowerText.includes('lonely')) {
      response += "Dealing with Sadness & Loneliness:\n\n";
      response += "💬 You're not alone:\n";
      response += "• Reach out to friends or family\n";
      response += "• Join support groups\n";
      response += "• Professional counseling can help\n\n";
      response += "🌈 Things that help:\n";
      response += "• Engage in activities you enjoy\n";
      response += "• Exercise releases endorphins\n";
      response += "• Spend time in nature\n";
      response += "• Connect with others\n\n";
      response += "📞 If you need professional help:\n• Contact a counselor or therapist\n• Reach out to crisis helplines";
    } else if (lowerText.includes('conflict') || lowerText.includes('argument') || lowerText.includes('fight') ||
               lowerText.includes('relationship')) {
      response += "Relationship & Conflict Help:\n\n";
      response += "🤝 Communication Tips:\n";
      response += "• Listen without interrupting\n";
      response += "• Express feelings using 'I' statements\n";
      response += "• Avoid blame and criticism\n";
      response += "• Find common ground\n\n";
      response += "🕊️ Resolving Conflicts:\n";
      response += "1. Stay calm and respectful\n";
      response += "2. Understand their perspective\n";
      response += "3. Find compromise\n";
      response += "4. Apologize if needed\n";
      response += "5. Move forward together";
    } else if (lowerText.includes('fail') || lowerText.includes('reject') || lowerText.includes('disappointment')) {
      response += "Dealing with Failure & Disappointment:\n\n";
      response += "💪 Resilience Tips:\n";
      response += "• Failure is part of learning\n";
      response += "• Analyze what went wrong\n";
      response += "• Make a plan to improve\n";
      response += "• Try again with lessons learned\n\n";
      response += "✨ Remember:\n";
      response += "• Everyone fails sometimes\n";
      response += "• Success comes after persistence\n";
      response += "• Your worth isn't defined by one failure";
    } else {
      response += "I'm Here to Support You:\n\n";
      response += "🤝 Please share:\n";
      response += "• What's troubling you?\n";
      response += "• How are you feeling?\n";
      response += "• What support do you need?\n\n";
      response += "💝 Remember:\n";
      response += "• Your feelings are valid\n";
      response += "• You deserve support\n";
      response += "• Things can get better\n• You can always reach out";
    }
    
    return response;
  }, []);

  const generateDigitalHelp = useCallback((text) => {
    if (!text.trim()) return "Describe the technical issue you're facing. Example: 'My phone keeps freezing' or 'Can't connect to WiFi'";
    
    const lowerText = text.toLowerCase();
    let response = "💻 Technical Support:\n\n";
    
    if (lowerText.includes('wifi') || lowerText.includes('internet') || lowerText.includes('connection') ||
        lowerText.includes('network')) {
      response += "Internet Connection Troubleshooting:\n\n";
      response += "🔌 Quick Fixes:\n";
      response += "1. Restart your device\n";
      response += "2. Toggle WiFi off and on\n";
      response += "3. Move closer to router\n";
      response += "4. Restart your router\n";
      response += "5. Check if other devices connect\n\n";
      response += "⚙️ Advanced:\n";
      response += "• Forget network and reconnect\n";
      response += "• Update router firmware\n";
      response += "• Check for interference\n";
      response += "• Contact ISP if still not working";
    } else if (lowerText.includes('slow') || lowerText.includes('lag') || lowerText.includes('freeze') ||
               lowerText.includes('crash')) {
      response += "Device Performance Issues:\n\n";
      response += "⚡ Speed Up Your Device:\n";
      response += "1. Close background apps\n";
      response += "2. Clear cache and temporary files\n";
      response += "3. Uninstall unused apps\n";
      response += "4. Restart device\n";
      response += "5. Update apps and OS\n\n";
      response += "💾 Storage:\n";
      response += "• Check storage space\n";
      response += "• Delete large unused files\n";
      response += "• Move photos to cloud";
    } else if (lowerText.includes('password') || lowerText.includes('login') || lowerText.includes('account')) {
      response += "Account & Password Help:\n\n";
      response += "🔐 Forgot Password:\n";
      response += "1. Click 'Forgot Password'\n";
      response += "2. Enter your email\n";
      response += "3. Check email for reset link\n";
      response += "4. Create new password\n\n";
      response += "🛡️ Security Tips:\n";
      response += "• Use strong passwords\n";
      response += "• Enable 2-factor authentication\n";
      response += "• Don't share passwords\n";
      response += "• Use different passwords for different accounts";
    } else if (lowerText.includes('update') || lowerText.includes('install') || lowerText.includes('app')) {
      response += "Updates & App Installation:\n\n";
      response += "📲 How to Update:\n";
      response += "1. Go to Settings > System\n";
      response += "2. Look for 'Software Update'\n";
      response += "3. Click 'Download and Install'\n";
      response += "4. Don't turn off during update\n\n";
      response += "📦 Installing Apps:\n";
      response += "• Use official app stores\n";
      response += "• Check app permissions\n";
      response += "• Download from trusted sources";
    } else {
      response += "Technical Problem Solver:\n\n";
      response += "Tell me:\n";
      response += "1. Device type (Phone/Laptop/Tablet)\n";
      response += "2. Operating system (Android/iOS/Windows/Mac)\n";
      response += "3. What's not working?\n";
      response += "4. When did it start?\n";
      response += "5. Any error messages?\n\n";
      response += "I'll help you troubleshoot step-by-step!";
    }
    
    return response;
  }, []);

  const handleGetHelp = () => {
    let reply = "";

    if (selectedCategory === "Directions") {
      reply = generateDirectionsHelp(helpText);
    } else if (selectedCategory === "Forms") {
      reply = generateFormsHelp(helpText);
    } else if (selectedCategory === "Translation") {
      reply = generateTranslationHelp(helpText);
    } else if (selectedCategory === "Academic") {
      reply = generateAcademicHelp(helpText);
    } else if (selectedCategory === "Support") {
      reply = generateSupportHelp(helpText);
    } else if (selectedCategory === "Digital Help") {
      reply = generateDigitalHelp(helpText);
    } else {
      reply = "Please select a category and describe your need.";
    }

    setBotReply(reply);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 flex items-center justify-center p-6 text-white pointer-events-auto">
      <div className="bg-white/10 backdrop-blur-xl p-10 rounded-3xl border border-white/20 max-w-md w-full pointer-events-auto">
        <h2 className="text-3xl font-bold mb-4">
          Request Help {selectedCategory ? `- ${selectedCategory}` : ""}
        </h2>

        <p className="text-gray-300 mb-6">
          Need assistance with something? Describe your request here.
        </p>

        <textarea
          ref={textareaRef}
          value={helpText}
          onChange={(e) => setHelpText(e.target.value)}
          className="w-full p-3 rounded-xl bg-white/10 border border-white/20 text-white mb-4 pointer-events-auto resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/50"
          placeholder="Describe your problem..."
          rows={4}
        />

        <button
          onClick={handleGetHelp}
          className="w-full px-6 py-3 bg-green-600 rounded-xl hover:bg-green-700 mb-4 font-semibold"
        >
          Get Help
        </button>

        {botReply && (
          <div className="mt-4 p-4 bg-white/10 border border-white/20 rounded-xl text-white whitespace-pre-wrap">
            ✅ {botReply}
          </div>
        )}

        <button
          onClick={() => setView("home")}
          className="w-full px-6 py-3 bg-blue-600 rounded-xl hover:bg-blue-700 mt-6 font-semibold"
        >
          Back to Home
        </button>
      </div>
    </div>
  );
}

export default React.memo(RequestHelpView);
