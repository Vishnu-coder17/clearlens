import type { LanguageCode } from '../shared/types';

export interface LocalizedUiLabels {
  bottomLineLabel: string;
  riskLabelPrefix: string;
  languageBridgeLabel: string;
  translatingLabel: string;
  criticalTitle: string;
  criticalSubtitle: string;
  criticalEmpty: string;
  watchTitle: string;
  watchSubtitle: string;
  watchEmpty: string;
  normalTitle: string;
  normalSubtitle: string;
  normalEmpty: string;
  sourceExcerptLabel: string;
  labRangesTitle: string;
  labRangesSubtitle: string;
  normalRangeLabel: string;
  medScheduleTitle: string;
  medScheduleSubtitle: string;
  colMedication: string;
  colMorning: string;
  colAfternoon: string;
  colNight: string;
  colNotes: string;
  doctorQuestionsTitle: string;
  doctorQuestionsSubtitle: string;
  copyAll: string;
  copy: string;
  copied: string;
  followUpLabel: string;
  clauseTranslatorTitle: string;
  clauseTranslatorSubtitle: string;
  originalJargonLabel: string;
  plainMeaningLabel: string;
  negotiationTitle: string;
  negotiationSubtitle: string;
  subjectLabel: string;
  copyMessage: string;
  messageCopied: string;
  toLabel: string;
  newDocument: string;
  scanAnother: string;
  printSummary: string;
  viewOriginal: string;
  hideOriginal: string;
  noMedsFound: string;
  listen: string;
  stopListening: string;
  statusHigh: string;
  statusBorderline: string;
  statusLow: string;
  statusNormal: string;
}

export const UI_LABELS: Record<LanguageCode, LocalizedUiLabels> = {
  en: {
    bottomLineLabel: 'Bottom Line',
    riskLabelPrefix: 'Attention Level',
    languageBridgeLabel: 'Language Bridge',
    translatingLabel: 'Translating into',
    criticalTitle: 'Critical Alerts',
    criticalSubtitle: 'Red flags and urgent items',
    criticalEmpty: 'No critical red flags were detected in this document.',
    watchTitle: 'Things to Watch',
    watchSubtitle: 'Clarify or follow up soon',
    watchEmpty: 'No extra items needing special clarification were found.',
    normalTitle: 'Standard & Normal',
    normalSubtitle: 'Routine terms or healthy values',
    normalEmpty: 'No additional routine items were listed separately.',
    sourceExcerptLabel: 'From document',
    labRangesTitle: 'Visual Lab Range Bars',
    labRangesSubtitle: 'Your results plotted directly against normal reference zones',
    normalRangeLabel: 'Normal range',
    medScheduleTitle: 'Daily Medication Schedule',
    medScheduleSubtitle: 'Clear timing breakdown from your prescription',
    colMedication: 'Medicine & Dose',
    colMorning: 'Morning',
    colAfternoon: 'Afternoon',
    colNight: 'Night',
    colNotes: 'Instructions',
    doctorQuestionsTitle: '3 Smart Questions to Ask Your Doctor',
    doctorQuestionsSubtitle: 'Bring or copy these questions for your next visit',
    copyAll: 'Copy all',
    copy: 'Copy',
    copied: 'Copied',
    followUpLabel: 'Follow-up guidance',
    clauseTranslatorTitle: 'Plain-English Clause Translator',
    clauseTranslatorSubtitle: 'Dense wording translated side by side',
    originalJargonLabel: 'Original Jargon',
    plainMeaningLabel: 'What It Actually Means',
    negotiationTitle: '1-Click Clarification & Negotiation Message',
    negotiationSubtitle: 'Ready to copy and send',
    subjectLabel: 'Subject',
    copyMessage: 'Copy message',
    messageCopied: 'Message copied',
    toLabel: 'To',
    newDocument: 'New Document',
    scanAnother: 'Scan another document',
    printSummary: 'Print',
    viewOriginal: 'View source',
    hideOriginal: 'Hide source',
    noMedsFound: 'No specific prescription medicines were listed in this document.',
    listen: 'Listen',
    stopListening: 'Stop audio',
    statusHigh: 'High',
    statusBorderline: 'Borderline',
    statusLow: 'Low',
    statusNormal: 'Normal',
  },
  ta: {
    bottomLineLabel: 'முக்கிய சுருக்கம்',
    riskLabelPrefix: 'கவன நிலை',
    languageBridgeLabel: 'மொழி மாற்றம்',
    translatingLabel: 'மொழிபெயர்க்கப்படுகிறது:',
    criticalTitle: 'முக்கிய எச்சரிக்கைகள்',
    criticalSubtitle: 'உடனடி கவனம் தேவைப்படும் அம்சங்கள்',
    criticalEmpty: 'இந்த ஆவணத்தில் உடனடி அபாய எச்சரிக்கைகள் எதுவும் இல்லை.',
    watchTitle: 'கவனிக்க வேண்டியவை',
    watchSubtitle: 'தெளிவுபடுத்த அல்லது தொடர வேண்டியவை',
    watchEmpty: 'கூடுதல் தெளிவுபடுத்தல் தேவைப்படும் அம்சங்கள் எதுவும் இல்லை.',
    normalTitle: 'வழக்கமானவை & இயல்பானவை',
    normalSubtitle: 'சாதாரண விதிகள் அல்லது இயல்பான மதிப்புகள்',
    normalEmpty: 'தனியாகப் பட்டியலிடப்பட்ட சாதாரண அம்சங்கள் இல்லை.',
    sourceExcerptLabel: 'ஆவணத்திலிருந்து',
    labRangesTitle: 'பரிசோதனை அளவு காட்சிப் பட்டைகள்',
    labRangesSubtitle: 'இயல்பான வரம்புடன் ஒப்பிடப்பட்ட உங்கள் முடிவுகள்',
    normalRangeLabel: 'இயல்பான வரம்பு',
    medScheduleTitle: 'தினசரி மருந்து அட்டவணை',
    medScheduleSubtitle: 'உங்கள் மருந்துச் சீட்டிலிருந்து எளிய நேரப் பட்டியல்',
    colMedication: 'மருந்து & அளவு',
    colMorning: 'காலை',
    colAfternoon: 'மதியம்',
    colNight: 'இரவு',
    colNotes: 'குறிப்புகள்',
    doctorQuestionsTitle: 'மருத்துவரிடம் கேட்க 3 முக்கிய கேள்விகள்',
    doctorQuestionsSubtitle: 'அடுத்த பரிசோதனைக்கு இவற்றை எடுத்துச் செல்லலாம்',
    copyAll: 'அனைத்தையும் நகலெடு',
    copy: 'நகலெடு',
    copied: 'நகலெடுக்கப்பட்டது',
    followUpLabel: 'தொடர் பரிசோதனை வழிகாட்டல்',
    clauseTranslatorTitle: 'எளிய மொழி பிரிவு மொழிபெயர்ப்பு',
    clauseTranslatorSubtitle: 'சிக்கலான வாசகங்களின் எளிய அர்த்தம்',
    originalJargonLabel: 'மூல வாசகம்',
    plainMeaningLabel: 'உண்மையான அர்த்தம்',
    negotiationTitle: 'ஒரே கிளிக் விளக்கக் கடிதம்',
    negotiationSubtitle: 'நகலெடுத்து அனுப்பத் தயாராக உள்ளது',
    subjectLabel: 'பொருள்',
    copyMessage: 'செய்தியை நகலெடு',
    messageCopied: 'நகலெடுக்கப்பட்டது',
    toLabel: 'பெறுநர்',
    newDocument: 'புதிய ஆவணம்',
    scanAnother: 'மற்றொரு ஆவணத்தை ஸ்கேன் செய்',
    printSummary: 'அச்சிடு',
    viewOriginal: 'மூலத்தைக் காட்டு',
    hideOriginal: 'மூலத்தை மறை',
    noMedsFound: 'இந்த ஆவணத்தில் தனிப்பட்ட மருந்துகள் குறிப்பிடப்படவில்லை.',
    listen: 'கேட்கவும்',
    stopListening: 'நிறுத்து',
    statusHigh: 'அதிகம்',
    statusBorderline: 'எல்லை நிலை',
    statusLow: 'குறைவு',
    statusNormal: 'இயல்பு',
  },
  hi: {
    bottomLineLabel: 'मुख्य निष्कर्ष',
    riskLabelPrefix: 'ध्यान स्तर',
    languageBridgeLabel: 'भाषा बदलें',
    translatingLabel: 'अनुवाद हो रहा है:',
    criticalTitle: 'गंभीर चेतावनियाँ',
    criticalSubtitle: 'तुरंत ध्यान देने योग्य बातें',
    criticalEmpty: 'इस दस्तावेज़ में कोई गंभीर चेतावनी नहीं मिली।',
    watchTitle: 'ध्यान रखने योग्य बातें',
    watchSubtitle: 'स्पष्ट करने या आगे देखने लायक बिंदु',
    watchEmpty: 'विशेष स्पष्टीकरण की ज़रूरत वाला कोई अतिरिक्त बिंदु नहीं है।',
    normalTitle: 'सामान्य और मानक',
    normalSubtitle: 'सामान्य शर्तें या संतुलित मान',
    normalEmpty: 'अलग से सूचीबद्ध कोई अतिरिक्त सामान्य बिंदु नहीं है।',
    sourceExcerptLabel: 'दस्तावेज़ से',
    labRangesTitle: 'विज़ुअल लैब रेंज बार',
    labRangesSubtitle: 'सामान्य सीमा की तुलना में आपके परिणाम',
    normalRangeLabel: 'सामान्य सीमा',
    medScheduleTitle: 'दैनिक दवा समय-सारणी',
    medScheduleSubtitle: 'आपके पर्चे से आसान समय विवरण',
    colMedication: 'दवा और खुराक',
    colMorning: 'सुबह',
    colAfternoon: 'दोपहर',
    colNight: 'रात',
    colNotes: 'निर्देश',
    doctorQuestionsTitle: 'डॉक्टर से पूछने लायक 3 समझदार सवाल',
    doctorQuestionsSubtitle: 'अपनी अगली मुलाक़ात के लिए इन्हें कॉपी या साथ रखें',
    copyAll: 'सभी कॉपी करें',
    copy: 'कॉपी करें',
    copied: 'कॉपी हुआ',
    followUpLabel: 'फॉलो-अप मार्गदर्शन',
    clauseTranslatorTitle: 'आसान भाषा खंड अनुवादक',
    clauseTranslatorSubtitle: 'जटिल शब्दावली का सरल मतलब',
    originalJargonLabel: 'मूल कानूनी भाषा',
    plainMeaningLabel: 'असली मतलब',
    negotiationTitle: '1-क्लिक स्पष्टीकरण और संवाद संदेश',
    negotiationSubtitle: 'कॉपी करके भेजने के लिए तैयार',
    subjectLabel: 'विषय',
    copyMessage: 'संदेश कॉपी करें',
    messageCopied: 'संदेश कॉपी हुआ',
    toLabel: 'प्राप्तकर्ता',
    newDocument: 'नया दस्तावेज़',
    scanAnother: 'दूसरा दस्तावेज़ स्कैन करें',
    printSummary: 'प्रिंट करें',
    viewOriginal: 'मूल देखें',
    hideOriginal: 'मूल छिपाएं',
    noMedsFound: 'इस दस्तावेज़ में कोई विशेष दवा सूचीबद्ध नहीं थी।',
    listen: 'सुनें',
    stopListening: 'ऑडियो रोकें',
    statusHigh: 'अधिक',
    statusBorderline: 'सीमा पर',
    statusLow: 'कम',
    statusNormal: 'सामान्य',
  },
  es: {
    bottomLineLabel: 'En resumen',
    riskLabelPrefix: 'Nivel de atención',
    languageBridgeLabel: 'Puente de idioma',
    translatingLabel: 'Traduciendo a',
    criticalTitle: 'Alertas críticas',
    criticalSubtitle: 'Señales de alerta y puntos urgentes',
    criticalEmpty: 'No se detectaron alertas críticas en este documento.',
    watchTitle: 'Puntos para revisar',
    watchSubtitle: 'Aclarar o dar seguimiento pronto',
    watchEmpty: 'No se encontraron puntos adicionales que requieran aclaración.',
    normalTitle: 'Estándar y normal',
    normalSubtitle: 'Cláusulas habituales o valores normales',
    normalEmpty: 'No se listaron otros puntos rutinarios por separado.',
    sourceExcerptLabel: 'Del documento',
    labRangesTitle: 'Barras visuales de laboratorio',
    labRangesSubtitle: 'Sus resultados comparados con los rangos de referencia normales',
    normalRangeLabel: 'Rango normal',
    medScheduleTitle: 'Horario diario de medicamentos',
    medScheduleSubtitle: 'Distribución clara según su receta',
    colMedication: 'Medicamento y dosis',
    colMorning: 'Mañana',
    colAfternoon: 'Tarde',
    colNight: 'Noche',
    colNotes: 'Indicaciones',
    doctorQuestionsTitle: '3 preguntas clave para su médico',
    doctorQuestionsSubtitle: 'Lleve o copie estas preguntas a su próxima consulta',
    copyAll: 'Copiar todo',
    copy: 'Copiar',
    copied: 'Copiado',
    followUpLabel: 'Seguimiento recomendado',
    clauseTranslatorTitle: 'Traductor de cláusulas a lenguaje sencillo',
    clauseTranslatorSubtitle: 'Texto original frente a su significado real',
    originalJargonLabel: 'Jerga original',
    plainMeaningLabel: 'Qué significa realmente',
    negotiationTitle: 'Mensaje de aclaración y negociación en 1 clic',
    negotiationSubtitle: 'Listo para copiar y enviar',
    subjectLabel: 'Asunto',
    copyMessage: 'Copiar mensaje',
    messageCopied: 'Mensaje copiado',
    toLabel: 'Para',
    newDocument: 'Nuevo documento',
    scanAnother: 'Escanear otro documento',
    printSummary: 'Imprimir',
    viewOriginal: 'Ver original',
    hideOriginal: 'Ocultar original',
    noMedsFound: 'No se indicaron medicamentos específicos en este documento.',
    listen: 'Escuchar',
    stopListening: 'Detener audio',
    statusHigh: 'Alto',
    statusBorderline: 'Límite',
    statusLow: 'Bajo',
    statusNormal: 'Normal',
  },
};
