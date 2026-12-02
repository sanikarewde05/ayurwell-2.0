import React, { useState } from 'react';
import {
  Bot,
  Send,
  X,
  Sparkles,
  User,
} from 'lucide-react';
import type { DiseaseConditionProfile } from '../../data/diseaseDietData';

interface DiseaseAiAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  condition: DiseaseConditionProfile;
  subConditionLabel?: string;
  userPrakriti?: string;
}

interface ChatMessage {
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export const DiseaseAiAssistantModal: React.FC<DiseaseAiAssistantModalProps> = ({
  isOpen,
  onClose,
  condition,
  subConditionLabel,
  userPrakriti = 'Tridosha',
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      sender: 'assistant',
      text: `Namaste! I am your AyurWell Clinical & Ayurvedic Nutrition Assistant. I can help answer evidence-based dietary questions for **${condition.label}${subConditionLabel ? ` (${subConditionLabel})` : ''}** calibrated to your **${userPrakriti}** constitution and ICMR-NIN 2024 guidelines. How can I support your nutrition today?`,
      timestamp: 'Just now',
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  if (!isOpen) return null;

  // Preset condition-specific prompt chips
  const getPromptChips = () => {
    const d = condition.id.toLowerCase();
    if (d.includes('diabet')) {
      return [
        'How do I blunt post-lunch glucose spikes?',
        'Can I eat seasonal fruits with diabetes?',
        'What are low-GI Indian breakfast swaps?',
        'How do soaked methi seeds help Agni?',
      ];
    }
    if (d.includes('hypertens')) {
      return [
        'What natural herbs replace table salt for tangy flavor?',
        'Is tender coconut water safe with my medication?',
        'How does the DASH plan translate to an Ayurvedic meal plan?',
        'Best calcium and magnesium rich foods?',
      ];
    }
    if (d.includes('pcos')) {
      return [
        'How does dietary fiber lower ovarian androgens?',
        'Are whole grains better than wheat for PCOS?',
        'Best plant protein combinations for hormonal balance?',
        'How does cinnamon water work for insulin resistance?',
      ];
    }
    if (d.includes('gerd') || d.includes('reflux')) {
      return [
        'What can I eat when severe heartburn strikes at night?',
        'Which fruits are safe and non-acidic?',
        'How to prepare Pitta-soothing CCF herbal tea?',
        'Is A2 cow ghee safe for acid reflux?',
      ];
    }
    if (d.includes('anemia') || d.includes('iron')) {
      return [
        'Why must I separate chai/coffee from meals by 2 hours?',
        'How does Vitamin C from Amla triple iron absorption?',
        'Best ways to prepare moringa (drumstick) leaves?',
        'How does cast-iron cooking enrich food iron?',
      ];
    }
    if (d.includes('thyroid')) {
      return [
        'Explain the 4-hour Levothyroxine absorption rule',
        'Are cooked cauliflower and cabbage safe to eat?',
        'Which Indian seeds provide natural selenium and zinc?',
        'Why does severe fasting harm thyroid deiodination?',
      ];
    }
    return [
      'What are the best foods to strengthen Jatharagni?',
      'How to make authentic churned Takra for gut microbiome?',
      'How do I identify personal digestive trigger foods?',
      'Safe high-fiber foods that avoid bloating?',
    ];
  };

  const promptChips = getPromptChips();

  const handleSendMessage = (textToSend?: string) => {
    const text = textToSend || inputText;
    if (!text.trim()) return;

    const userMsg: ChatMessage = {
      sender: 'user',
      text: text.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);

    // Contextual simulated responses based on ICMR-NIN & Ayurveda guidelines
    setTimeout(() => {
      let reply = '';
      const q = text.toLowerCase();

      if (q.includes('levothyroxine') || q.includes('thyronorm') || q.includes('4-hour')) {
        reply = `**Levothyroxine Timing Rule:**\n\n1. **Absorption Window:** Levothyroxine binds tightly to calcium, iron, soy isoflavones, and concentrated dietary fiber in the stomach/duodenum, forming insoluble chelates that reduce medication absorption by up to 40%.\n2. **Protocol:** Take your tablet on an empty stomach with plain water at least 45 minutes before tea or breakfast, and maintain a **strict 4-hour separation** before consuming calcium supplements, milk, iron-rich meals, or soy foods.\n3. **Ayurvedic note:** Light warm water enkindles Agni without disrupting pharmaceutical dissolution.`;
      } else if (q.includes('chai') || q.includes('coffee') || q.includes('tea')) {
        reply = `**Tea/Coffee & Mineral Inhibition:**\n\nTannins, chlorogenic acid, and polyphenols in black tea and coffee bind non-heme plant iron in the gut lumen, reducing absorption by **60% to 70%**.\n\n* **Guideline:** Separate all tea or coffee by at least **2 hours** before or after iron-rich meals (such as black chana, moringa leaves, or sprouted ragi).\n* **Pair with:** Fresh lemon juice or raw amla, which acts as a reducing agent converting ferric iron into easily absorbable ferrous iron.`;
      } else if (q.includes('salt') || q.includes('sodium')) {
        reply = `**Evidence-Based Sodium Reduction & Flavor Alternatives:**\n\nWHO and ICMR-NIN recommend restricting dietary sodium to **< 2,000 mg/day (< 5g salt)** for blood pressure control.\n\n* **Flavor Boosters:** Use fresh lemon juice, amchur (dry mango powder), kokum, crushed roasted jeera (cumin), fresh mint, and chopped coriander leaves.\n* **Caution on Salt Substitutes:** Avoid commercial potassium-based "Lona" salt substitutes if you have kidney disease or take ACE inhibitors (Ramipril, Telmisartan), as they pose hyperkalemia risks.`;
      } else if (q.includes('glucose') || q.includes('spikes') || q.includes('fruit')) {
        reply = `**Glycemic Regulation & Fruit Guidance:**\n\n* **Fiber Pre-loading:** Starting meals with a bowl of raw cucumber salad or soaked fenugreek (methi) seeds blunts postprandial glucose surges by slowing starch digestion.\n* **Fruits:** Low-glycemic whole fruits like guava (amrood), crisp apples, and sweet pomegranates are completely safe in portion sizes of 100g, eaten as standalone mid-morning snacks rather than with heavy meals.\n* **Avoid:** Fruit juices without pulp, which deliver rapid free fructose without protective dietary fiber.`;
      } else {
        reply = `**Clinical & Ayurvedic Synthesis for ${condition.label}:**\n\n* **Nutritional Target:** Prioritize ${condition.primaryNutrientIds.map((n) => n.replace('_', ' ')).join(', ')} aligned with ICMR-NIN 2024 recommendations.\n* **Prakriti Balance:** As your constitution is **${userPrakriti}**, emphasize foods that possess ${condition.ayurvedicLayer.virya === 'USHA' ? 'warm (Ushna)' : 'cooling (Shita)'} virya and ${condition.ayurvedicLayer.dominantRasas[0]} rasa.\n* **Safety Precaution:** Never discontinue prescribed medications without clinical physician supervision. Nutrition acts synergistically to support tissue Dhatu healing and systemic vitality.`;
      }

      setMessages((prev) => [
        ...prev,
        {
          sender: 'assistant',
          text: reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
      setIsTyping(false);
    }, 700);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 animate-in fade-in">
      <div className="bg-white rounded-3xl p-5 sm:p-6 max-w-2xl w-full shadow-2xl border border-[#E7E0D3] space-y-4 my-6 flex flex-col h-[85vh]">
        {/* HEADER */}
        <div className="flex items-center justify-between border-b border-gray-100 pb-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#1B4D3E] text-white flex items-center justify-center shadow-xs">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  AyurWell AI Clinical Companion
                </span>
                <span className="text-[10px] text-gray-500">{condition.label}</span>
              </div>
              <h3 className="text-base sm:text-lg font-serif font-bold text-gray-900">
                Personalized Dietary Consultation
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 transition-all font-bold"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* CHAT MESSAGES BODY */}
        <div className="flex-1 overflow-y-auto space-y-3 p-1 text-xs">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`flex items-start gap-2.5 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {m.sender === 'assistant' && (
                <div className="w-7 h-7 rounded-xl bg-[#1B4D3E] text-white flex items-center justify-center shrink-0 text-xs font-bold mt-0.5">
                  <Bot className="w-4 h-4" />
                </div>
              )}
              <div
                className={`max-w-[85%] sm:max-w-[75%] p-3.5 rounded-2xl text-xs leading-relaxed space-y-1 ${
                  m.sender === 'user'
                    ? 'bg-[#1B4D3E] text-white rounded-tr-none'
                    : 'bg-[#FAF7F2] text-gray-800 border border-[#E7E0D3] rounded-tl-none'
                }`}
              >
                <div className="whitespace-pre-line">{m.text}</div>
                <span
                  className={`text-[9px] block text-right ${
                    m.sender === 'user' ? 'text-emerald-200' : 'text-gray-400'
                  }`}
                >
                  {m.timestamp}
                </span>
              </div>
              {m.sender === 'user' && (
                <div className="w-7 h-7 rounded-xl bg-gray-200 text-gray-700 flex items-center justify-center shrink-0 text-xs font-bold mt-0.5">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}

          {isTyping && (
            <div className="flex items-center gap-2 text-xs text-gray-400 italic pl-10">
              <Sparkles className="w-3.5 h-3.5 animate-spin text-emerald-600" />
              <span>Analyzing medical guidelines & Ayurvedic texts...</span>
            </div>
          )}
        </div>

        {/* PROMPT CHIPS */}
        <div className="shrink-0 space-y-1.5 border-t border-gray-100 pt-3">
          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 block">
            Suggested Clinical Questions:
          </span>
          <div className="flex flex-wrap gap-1.5 overflow-x-auto max-h-18">
            {promptChips.map((chip, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(chip)}
                className="text-[11px] bg-gray-50 hover:bg-emerald-50 text-gray-700 hover:text-emerald-950 border border-gray-200 px-2.5 py-1 rounded-xl transition-all text-left"
              >
                {chip}
              </button>
            ))}
          </div>
        </div>

        {/* INPUT BOX */}
        <div className="shrink-0 flex gap-2">
          <input
            type="text"
            placeholder="Ask about ingredients, food combinations, drug timing..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            className="flex-1 text-xs p-3 rounded-2xl border border-gray-300 focus:outline-emerald-600"
          />
          <button
            onClick={() => handleSendMessage()}
            className="bg-[#1B4D3E] hover:bg-emerald-900 text-white px-4 py-2.5 rounded-2xl font-medium text-xs flex items-center gap-1.5 transition-all shadow-xs"
          >
            <span>Ask</span>
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
