import { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import DashboardHome from './components/DashboardHome';
import AIVideoAgent from './components/AIVideoAgent';
import AIVideoAvatar from './components/AIVideoAvatar';
import AIVideoSlideshow from './components/AIVideoSlideshow';
import CustomAvatarCreator from './components/CustomAvatarCreator';
import AIVoiceCloning from './components/AIVoiceCloning';
import MyLibrary from './components/MyLibrary';
import BillingSettingsComp from './components/BillingSettingsComp';
import { ActiveTab, AvatarPreset, VoiceItem, LibraryItem, BillingSettings } from './types';

export default function App() {
  // Tab control
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');

  // Billing & credit pools state
  const [billing, setBilling] = useState<BillingSettings>(() => {
    const saved = localStorage.getItem('ai_studio_billing');
    return saved ? JSON.parse(saved) : {
      plan: 'Pro Plan',
      credits: 1250,
      maxCredits: 2500,
      paymentMethod: 'Visa ending in 4432',
      nextRenewal: '30/06/2026'
    };
  });

  // Cloned voices list
  const [clonedVoices, setClonedVoices] = useState<VoiceItem[]>(() => {
    const saved = localStorage.getItem('ai_studio_cloned_voices');
    if (saved) {
      try {
        const parsed: VoiceItem[] = JSON.parse(saved);
        const seen = new Set<string>();
        return parsed.filter(v => {
          if (!v || !v.id || seen.has(v.id)) return false;
          seen.add(v.id);
          return true;
        });
      } catch (err) {
        return [];
      }
    }
    return [];
  });

  // Custom visual twins list
  const [customAvatars, setCustomAvatars] = useState<AvatarPreset[]>(() => {
    const saved = localStorage.getItem('ai_studio_custom_avatars');
    if (saved) {
      try {
        const parsed: AvatarPreset[] = JSON.parse(saved);
        const seen = new Set<string>();
        return parsed.filter(a => {
          if (!a || !a.id || seen.has(a.id)) return false;
          seen.add(a.id);
          return true;
        });
      } catch (err) {
        return [];
      }
    }
    return [];
  });

  // Saved creations vault
  const [library, setLibrary] = useState<LibraryItem[]>(() => {
    const saved = localStorage.getItem('ai_studio_library');
    let items: LibraryItem[] = [];
    if (saved) {
      try {
        items = JSON.parse(saved);
      } catch (err) {
        items = [];
      }
    } else {
      // Default prebaked creations so workspace feels alive on load!
      items = [
        {
          id: 'preb_vid_1',
          type: 'video',
          title: 'Enterprise Welcome Presenter - Emma',
          description: 'Completed 1080p presenter video. Background: professional office, lighting: soft diffuse studio.',
          date: '28/05/2026',
          avatarId: 'emma',
          avatarName: 'Emma',
          avatarEmoji: '👩‍💼',
          voiceName: 'Sarah Pro',
          script: 'Hello! Welcome to our enterprise creative suite. Today we will show you how to generate fully customized virtual twin presenters directly from simple text specifications with no camera required.',
          duration: '22s',
          status: 'ready'
        },
        {
          id: 'preb_aud_1',
          type: 'audio',
          title: 'Premium Voice Over - Alex Narrator',
          description: 'Text-to-speech audio render. Accent US Standard, Warm Narration profile style.',
          date: '24/05/2026',
          voiceName: 'Alex Narrator',
          script: 'This is a high-fidelity synthetic voiceover profile. Simply customize stability and clarity guidelines to perfect delivery cadence.',
          duration: '12s',
          status: 'ready'
        }
      ];
    }

    // Force inject the user's requested demo video if not already present
    if (!items.some(item => item.id === 'user_requested_demo_vid')) {
      items.unshift({
        id: 'user_requested_demo_vid',
        type: 'video',
        title: 'Debt Free Fantasy - Financial Reality Video',
        description: 'American Consumer Debt Deep Dive presentation. Background: Minimal Luxury Executive Suite. Voice: Alex Narrator.',
        date: '31/05/2026',
        avatarId: 'alex',
        avatarName: 'Alex',
        avatarEmoji: '🧔',
        voiceName: 'Alex Narrator',
        script: `Imagine waking up tomorrow...\n\nNo mortgage.\n\nNo credit card.\n\nNo student loans.\n\nNo car payment.\n\nNothing owed to anyone.\n\nFor millions of Americans...\n\nthat sounds less like reality...\n\nand more like fantasy.\n\nToday, Americans collectively owe over trillions of dollars in consumer debt.\n\nThe average household carries multiple forms of debt simultaneously.\n\nCredit cards.\n\nCar loans.\n\nMortgages.\n\nStudent loans.\n\nBuy Now Pay Later.\n\nAnd yet...\n\nthis wasn't always normal.\n\nSo how did borrowing money become the foundation of the American economy?\n\nAnd who profits from it?`,
        duration: '45s',
        status: 'ready'
      });
    }
    return items;
  });

  // Persists states
  useEffect(() => {
    localStorage.setItem('ai_studio_billing', JSON.stringify(billing));
  }, [billing]);

  useEffect(() => {
    localStorage.setItem('ai_studio_cloned_voices', JSON.stringify(clonedVoices));
  }, [clonedVoices]);

  useEffect(() => {
    localStorage.setItem('ai_studio_custom_avatars', JSON.stringify(customAvatars));
  }, [customAvatars]);

  useEffect(() => {
    localStorage.setItem('ai_studio_library', JSON.stringify(library));
  }, [library]);

  // Handle deduct credits (fee validation checks)
  const handleDeductCredits = (amount: number): boolean => {
    if (billing.credits >= amount) {
      setBilling(prev => ({
        ...prev,
        credits: prev.credits - amount
      }));
      return true;
    }
    return false;
  };

  // Manage library state
  const handleAddLibraryItem = (item: LibraryItem) => {
    setLibrary(prev => [item, ...prev]);
  };

  const handleRemoveLibraryItem = (id: string) => {
    setLibrary(prev => prev.filter(item => item.id !== id));
  };

  // Manage cloned voices
  const handleAddClonedVoice = (voice: VoiceItem) => {
    setClonedVoices(prev => {
      if (prev.some(v => v.id === voice.id)) return prev;
      return [...prev, voice];
    });
  };

  // Manage custom twin avatars
  const handleAddCustomAvatar = (avatar: AvatarPreset) => {
    setCustomAvatars(prev => {
      if (prev.some(a => a.id === avatar.id)) return prev;
      return [...prev, avatar];
    });
  };

  // Manual credits refill
  const handleTopUpCredits = (amount: number) => {
    setBilling(prev => ({
      ...prev,
      credits: Math.min(prev.credits + amount, prev.maxCredits)
    }));
  };

  // Sub upgrades
  const handleUpgradePlan = (newPlan: string) => {
    setBilling(prev => ({
      ...prev,
      plan: newPlan === 'enterprise' ? 'Enterprise Trial' : 'Pro Plan',
      maxCredits: newPlan === 'enterprise' ? 10000 : 2500,
      credits: newPlan === 'enterprise' ? prev.credits + 5000 : prev.credits
    }));
    alert(`Success! Upgraded plan level to ${newPlan === 'enterprise' ? 'Enterprise Suite' : 'Pro Plan'} and bumped balance!`);
  };

  // Render correct tab view panel
  const renderTabContent = () => {
    switch (activeTab) {
      case 'home':
        return (
          <DashboardHome 
            setActiveTab={setActiveTab} 
            billing={billing} 
            library={library} 
          />
        );
      case 'video-agent':
        return (
          <AIVideoAgent 
            onAddLibraryItem={handleAddLibraryItem} 
            deductCredits={handleDeductCredits} 
          />
        );
      case 'video-avatar':
        return (
          <AIVideoAvatar
            onAddLibraryItem={handleAddLibraryItem}
            deductCredits={handleDeductCredits}
            clonedVoices={clonedVoices}
            customAvatars={customAvatars}
            onAddCustomAvatar={handleAddCustomAvatar}
          />
        );
      case 'image-video':
        return (
          <AIVideoSlideshow
            onAddLibraryItem={handleAddLibraryItem}
            deductCredits={handleDeductCredits}
            clonedVoices={clonedVoices}
            setActiveTab={setActiveTab}
          />
        );
      case 'avatar':
        return (
          <CustomAvatarCreator 
            onAddCustomAvatar={handleAddCustomAvatar} 
          />
        );
      case 'voice-cloning':
        return (
          <AIVoiceCloning 
            onAddLibraryItem={handleAddLibraryItem}
            clonedVoices={clonedVoices}
            onAddClonedVoice={handleAddClonedVoice}
            deductCredits={handleDeductCredits}
          />
        );
      case 'library':
        return (
          <MyLibrary 
            library={library} 
            onRemoveItem={handleRemoveLibraryItem} 
          />
        );
      case 'billing':
        return (
          <BillingSettingsComp
            billing={billing}
            onTopUpCredits={handleTopUpCredits}
            onUpgradePlan={handleUpgradePlan}
          />
        );
      default:
        return <div className="p-8 text-white">404 - Tab Panel Not Found</div>;
    }
  };

  return (
    <div id="ai-creative-workspace-wrapper" className="flex h-screen w-screen overflow-hidden bg-[#07070a]">
      {/* Sidebar navigation */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        billing={billing} 
      />

      {/* Primary viewport content box */}
      <main id="primary-workspace-panel" className="flex-1 flex flex-col h-full overflow-hidden bg-[#09090c]">
        {renderTabContent()}
      </main>
    </div>
  );
}
