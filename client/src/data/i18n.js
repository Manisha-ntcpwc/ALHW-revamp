export const translations = {
  en: {
    skipToMain: 'Skip to main content',
    textSize: 'Text Size',
    language: 'Language',
    darkMode: 'Switch to dark mode',
    lightMode: 'Switch to light mode',
    speak: 'Read page aloud',
    stopSpeak: 'Stop reading',
    dashboard: 'Dashboard',
    userManagement: 'User Management',
    userList: 'User List',
    moduleManagement: 'Module Management',
    requestModules: 'Request Modules',
    projectManagement: 'Project Management',
    projectList: 'Project List',
    heroBrand: 'Andaman Lakshadweep Harbour Works',
    heroSubtitle: 'Ministry of Ports, Shipping & Waterways · Government of India',
    govtLabel: 'Government of India',
  },
  hi: {
    skipToMain: 'मुख्य सामग्री पर जाएं',
    textSize: 'पाठ आकार',
    language: 'Language',
    darkMode: 'डार्क मोड पर जाएं',
    lightMode: 'लाइट मोड पर जाएं',
    speak: 'पृष्ठ पढ़कर सुनाएं',
    stopSpeak: 'पढ़ना बंद करें',
    dashboard: 'डैशबोर्ड',
    userManagement: 'उपयोगकर्ता प्रबंधन',
    userList: 'उपयोगकर्ता सूची',
    moduleManagement: 'मॉड्यूल प्रबंधन',
    requestModules: 'मॉड्यूल अनुरोध',
    projectManagement: 'परियोजना प्रबंधन',
    projectList: 'परियोजना सूची',
    heroBrand: 'अंडमान लक्षद्वीप हार्बर वर्क्स',
    heroSubtitle: 'पत्तन, पोत परिवहन और जलमार्ग मंत्रालय · भारत सरकार',
    govtLabel: 'भारत सरकार',
  },
}

export function t(lang, key) {
  return translations[lang]?.[key] ?? translations.en[key] ?? key
}
