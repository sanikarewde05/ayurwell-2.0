import React, { useState } from 'react';
import type { WomensHealthStage } from '../../types';
import { WOMENS_HEALTH_JOURNEYS, SCIENTIFIC_REFERENCES } from '../../data/womensHealthData';
import {
  Sparkles,
  Send,
  Bot,
  User,
  ShieldCheck,
  X,
  BookOpen,
} from 'lucide-react';

interface WomensAiAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentStage: WomensHealthStage;
}

interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  evidenceBadge?: string;
  referenceKey?: string;
  timestamp: string;
}

const PRESET_PROMPTS: Record<WomensHealthStage, string[]> = {
  MENSTRUATION: [
    'How do I maximize iron absorption from dal and palak?',
    'What causes menstrual cramps from an Ayurvedic perspective?',
    'Why should I avoid drinking chai or coffee immediately after meals?',
    'Which foods help restore energy during the menstrual flow phase?',
  ],
  PCOS: [
    'What does the 2023 International Guideline say about PCOS diets?',
    'Which ancient Indian grains have the lowest glycemic index for PCOS?',
    'Can seed cycling replace medical treatment for PCOS?',
    'What are the best plant-based protein sources for insulin resistance?',
  ],
  PREGNANCY: [
    'Which foods are strictly contraindicated during pregnancy?',
    'How can I meet my 1000mg calcium target safely if I am lactose-intolerant?',
    'What Ayurvedic foods are recommended to soothe first-trimester nausea?',
    'Is raw papaya truly harmful during pregnancy?',
  ],
  POSTPARTUM: [
    'What are the core nutritional principles of Sutika Paricharya?',
    'How do hydration and protein affect breast milk supply?',
    'What foods help recover tissue strength after a C-section or tear?',
    'Are heavy herbal galactagogues safe while nursing?',
  ],
  MENOPAUSE: [
    'How can I protect bone density after menopause using Indian foods?',
    'Which foods contain natural phytoestrogens to ease hot flashes?',
    'What does Ayurveda recommend for perimenopausal sleep disturbance?',
    'What is the recommended daily calcium and Vitamin D intake for women over 50?',
  ],
  ANEMIA: [
    'How can I naturally boost hemoglobin with Ayurvedic foods?',
    'Which foods inhibit iron absorption that I should avoid?',
    'What are the best Vitamin C pairings for iron-rich meals?',
  ],
  NONE: [
    'How can I balance my daily nutrition with Ayurveda?',
    'What are the seasonal diet recommendations for women?',
  ],
};

// Grounded knowledge retriever for instant reliable offline AI responses
const generateGroundedResponse = (stage: WomensHealthStage, question: string): ChatMessage => {
  const q = question.toLowerCase();
  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  if (q.includes('iron') || q.includes('absorption') || q.includes('dal') || q.includes('chai') || q.includes('coffee')) {
    return {
      id: Math.random().toString(),
      sender: 'ai',
      timestamp: time,
      evidenceBadge: 'Official nutrition guidance',
      referenceKey: 'ICMR_NIN_2024',
      text: `Plant-based iron (non-heme iron) found in lentils, millets, and greens requires specific digestive conditions for optimal absorption:

1. **Catalyst Pairing:** Non-heme iron requires reduction from ferric (Fe3+) to ferrous (Fe2+) state. Pair plant iron with 25–50mg Vitamin C (lemon juice squeezed over dal, amla, guava, or tomatoes) to boost absorption by up to 300%.
2. **Inhibitor Window:** Polyphenols and tannins in tea, coffee, and green tea form insoluble complexes with iron. Maintain at least a **60–90 minute gap** after meals before enjoying tea or coffee.
3. **Ayurvedic Ahara:** Cook vegetable dals in seasoned cast-iron vessels. This naturally enriches food with bioavailable iron ions without metallic taste.`,
    };
  }

  if (q.includes('pcos') || q.includes('insulin') || q.includes('seed cycling') || q.includes('grain')) {
    return {
      id: Math.random().toString(),
      sender: 'ai',
      timestamp: time,
      evidenceBadge: 'Strong guideline support',
      referenceKey: 'MONASH_PCOS_2023',
      text: `Based on the 2023 International Evidence-Based Guideline for PCOS (Monash University / Endocrine Society):

1. **Dietary Patterns:** No single diet has proven superior (e.g., keto vs vegan). Sustainable healthy eating patterns prioritizing low-GI whole grains (Barley/Yava, Ragi, Jowar) over refined flour produce the best metabolic and ovulatory outcomes.
2. **Seed Cycling Reality:** While flaxseed, pumpkin, sesame, and sunflower seeds provide valuable zinc, magnesium, and omega-3 fatty acids, clinical trials have not demonstrated hormonal cures. They should be embraced as nutritious seeds, not medical therapy.
3. **Safety Warning:** Avoid extreme restrictive fasts or severe calorie deprivation, which spikes cortisol and disrupts hypothalamic-pituitary-ovarian signaling.`,
    };
  }

  if (q.includes('pregnant') || q.includes('pregnancy') || q.includes('contraindicated') || q.includes('papaya') || q.includes('avoid')) {
    return {
      id: Math.random().toString(),
      sender: 'ai',
      timestamp: time,
      evidenceBadge: 'Strong guideline support',
      referenceKey: 'WHO_MATERNAL_CARE',
      text: `Strict prenatal dietary safety protocol during Garbhini Paricharya:

1. **Strict Avoidance:**
   - Unpasteurized dairy & soft artisanal cheeses (Listeria risk).
   - Raw or runny eggs and raw sprouts (Salmonella risk).
   - Raw/unripe green papaya and excessive unripened pineapple (papain/bromelain associated with uterine hyper-motility).
   - High-mercury apex predators (swordfish, king mackerel).
2. **High-Dose Caution:** Avoid herbal churnas, commercial detox formulas, or Bhasmas. Retinol Vitamin A supplements over 3000 mcg must be avoided due to teratogenicity risk.
3. **Always Wash & Cook:** Ensure all vegetables are thoroughly washed in clean water and cooked thoroughly before consumption.`,
    };
  }

  if (q.includes('postpartum') || q.includes('sutika') || q.includes('lactation') || q.includes('milk') || q.includes('c-section')) {
    return {
      id: Math.random().toString(),
      sender: 'ai',
      timestamp: time,
      evidenceBadge: 'Official nutrition guidance',
      referenceKey: 'WHO_MATERNAL_CARE',
      text: `Nutritional recovery and lactation support in Sutika Paricharya:

1. **Fluid Requirements:** Maternal hydration is the primary volume driver of breast milk. Nursing mothers require 3.0 to 3.8 liters of total fluids daily (warm water, cumin-fennel infusions, light dal broths).
2. **Protein for Wound Repair:** Whether recovering from a vaginal delivery or C-section, maternal tissue healing requires 15–20g of additional daily protein (ICMR-NIN RDA: ~65g/day for lactating mothers).
3. **Digestive Care:** Digestion is deeply sensitive post-labor. Start with soft, warm Yavagu (congee) and moong dal before heavy nuts or seeds. Avoid cold, dry, or gassy foods.`,
    };
  }

  if (q.includes('menopause') || q.includes('bone') || q.includes('calcium') || q.includes('hot flash')) {
    return {
      id: Math.random().toString(),
      sender: 'ai',
      timestamp: time,
      evidenceBadge: 'Official nutrition guidance',
      referenceKey: 'NIH_NIA_MENOPAUSE',
      text: `Bone preservation and vasomotor support during Rajonivritti:

1. **Bone Mineral Defense:** Estrogen decline accelerates osteoclastic bone resorption. Aim for 1200mg/day of calcium through ragi, sesame seeds (Til), curd, paneer, and fortified plant milks, coupled with daily morning sunlight for Vitamin D3 synthesis.
2. **Phytoestrogen Foods:** Incorporate moderate culinary soy foods (edamame, tofu), flaxseeds, and legumes to supply natural isoflavones and lignans that gently bind beta-estrogen receptors.
3. **Vasomotor Comfort:** Avoid evening red chilies, excess caffeine, and heated alcoholic beverages. Traditional Shatavari and warm cardamom milk before bed soothe Vata-Pitta restlessness.`,
    };
  }

  // Default balanced clinical + ayurvedic response
  const journey = WOMENS_HEALTH_JOURNEYS[stage];
  return {
    id: Math.random().toString(),
    sender: 'ai',
    timestamp: time,
    evidenceBadge: 'Official nutrition guidance',
    referenceKey: 'ICMR_NIN_2024',
    text: `Regarding your query for **${journey.title}**:

1. **Evidence-Based Foundation:** Your nutritional plan prioritizes whole Indian foods providing bioavailable micronutrients aligned with ICMR-NIN 2024 standards.
2. **Ayurvedic Ahara Balance:** We emphasize warming digestive spices (Jeera, Saunf, Adrak), freshly cooked warm meals, and gentle daily rhythms to pacify aggravated Doshas.
3. **Clinical Safety:** Always consult with your obstetrician, gynecologist, or certified clinical dietitian for individual diagnostic questions or before starting any therapeutic supplement.`,
  };
};

export const WomensAiAssistantModal: React.FC<WomensAiAssistantModalProps> = ({
  isOpen,
  onClose,
  currentStage,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'ai',
      timestamp: 'Now',
      evidenceBadge: 'Official nutrition guidance',
      text: `Hello! I am your **AyurWell Women's Health Clinical & Ayurvedic Assistant**, grounded in ICMR-NIN 2024, IFCT 2017, WHO Maternal guidelines, and the 2023 International PCOS Guideline. How can I support your nutrition and wellness journey today?`,
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  if (!isOpen) return null;

  const handleSendMessage = (textToSend?: string) => {
    const text = textToSend || inputText;
    if (!text.trim()) return;

    const userMsg: ChatMessage = {
      id: Math.random().toString(),
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputText('');
    setIsTyping(true);

    setTimeout(() => {
      const aiReply = generateGroundedResponse(currentStage, text);
      setMessages((prev) => [...prev, aiReply]);
      setIsTyping(false);
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#FFF8F4] rounded-3xl max-w-3xl w-full h-[85vh] flex flex-col border-2 border-[#174B3A]/25 shadow-2xl overflow-hidden text-[#263B32]">
        
        {/* MODAL HEADER — Deep Emerald with Gold & Berry Pink accents */}
        <div className="bg-gradient-to-r from-[#174B3A] via-[#1C5A46] to-[#174B3A] text-white p-5 flex items-center justify-between border-b-4 border-[#F3B94F]">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-[#F3B94F] flex items-center justify-center shadow-sm">
              <Bot className="w-6 h-6 text-[#174B3A]" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-serif font-bold text-xl text-white">AyurWell Health Assistant</h3>
                <span className="text-xs bg-[#D94F76] text-white px-2.5 py-0.5 rounded-full font-extrabold shadow-2xs">
                  Evidence-Grounded
                </span>
              </div>
              <p className="text-sm text-[#E8F0E7]">
                Grounded in ICMR-NIN, IFCT & Monash PCOS Guidelines
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full bg-[#D94F76] hover:bg-[#BE3E63] text-white transition-colors cursor-pointer shadow-xs"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* QUICK QUESTION PILLS */}
        <div className="bg-[#E8F0E7]/85 p-3 border-b border-[#174B3A]/15 overflow-x-auto flex items-center space-x-2 scrollbar-none">
          <span className="text-[13px] font-extrabold text-[#174B3A] shrink-0 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-[#D94F76]" /> Ask:
          </span>
          {(PRESET_PROMPTS[currentStage] || []).map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(prompt)}
              className="text-sm shrink-0 px-3 py-1.5 rounded-xl bg-[#FFF8F4] hover:bg-[#174B3A] hover:text-white text-[#263B32] border border-[#E6D9CE] hover:border-[#174B3A] shadow-2xs transition-all font-bold cursor-pointer"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* CHAT MESSAGES BODY */}
        <div className="flex-1 p-5 overflow-y-auto space-y-4 bg-[#FFF8F4]/70">
          {messages.map((msg) => {
            const isAi = msg.sender === 'ai';
            const ref = msg.referenceKey ? SCIENTIFIC_REFERENCES[msg.referenceKey] : null;

            return (
              <div
                key={msg.id}
                className={`flex items-start space-x-3 ${isAi ? '' : 'flex-row-reverse space-x-reverse'}`}
              >
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 shadow-xs ${
                    isAi
                      ? 'bg-[#174B3A] text-[#F3B94F]'
                      : 'bg-[#D94F76] text-white'
                  }`}
                >
                  {isAi ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                </div>

                <div
                  className={`max-w-[82%] rounded-2xl p-4 text-sm sm:text-base space-y-2 shadow-sm leading-relaxed ${
                    isAi
                      ? 'bg-white text-[#263B32] border-2 border-[#E6D9CE]'
                      : 'bg-[#174B3A] text-white'
                  }`}
                >
                  {isAi && msg.evidenceBadge && (
                    <div className="flex items-center space-x-1.5 pb-1.5 border-b border-[#E6D9CE] text-[13px]">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#D94F76]" />
                      <span className="font-extrabold text-[#174B3A]">{msg.evidenceBadge}</span>
                    </div>
                  )}

                  <div className="whitespace-pre-line font-sans">{msg.text}</div>

                  {ref && (
                    <div className="mt-2 pt-2 border-t border-[#E6D9CE] text-[13px] text-[#56695F] flex items-center justify-between">
                      <span className="flex items-center gap-1 font-medium">
                        <BookOpen className="w-3 h-3 text-[#D94F76]" />
                        Ref: {ref.title} ({ref.year})
                      </span>
                      <a
                        href={ref.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#174B3A] hover:text-[#D94F76] hover:underline font-extrabold"
                      >
                        Source PDF ↗
                      </a>
                    </div>
                  )}

                  <div className={`text-xs text-right ${isAi ? 'text-[#56695F]' : 'text-[#E8F0E7]'}`}>{msg.timestamp}</div>
                </div>
              </div>
            );
          })}

          {isTyping && (
            <div className="flex items-center space-x-2 text-sm text-[#56695F] italic p-2">
              <Bot className="w-4 h-4 animate-bounce text-[#174B3A]" />
              <span>AyurWell assistant is compiling evidence...</span>
            </div>
          )}
        </div>

        {/* INPUT FORM FOOTER */}
        <div className="p-4 bg-[#FFF8F4] border-t-2 border-[#E6D9CE] flex items-center space-x-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder={`Ask about ${WOMENS_HEALTH_JOURNEYS[currentStage]?.title || 'nutrition'}, foods, safety...`}
            className="flex-1 px-4 py-2.5 rounded-2xl border border-[#E6D9CE] bg-white text-sm sm:text-base focus:outline-none focus:border-[#174B3A] text-[#263B32]"
          />
          <button
            onClick={() => handleSendMessage()}
            disabled={!inputText.trim()}
            className="px-5 py-2.5 rounded-2xl bg-[#174B3A] hover:bg-[#11392C] disabled:opacity-50 text-white font-bold text-sm flex items-center space-x-1.5 shadow-sm transition-all cursor-pointer"
          >
            <span>Send</span>
            <Send className="w-3.5 h-3.5 text-[#F3B94F]" />
          </button>
        </div>

      </div>
    </div>
  );
};
