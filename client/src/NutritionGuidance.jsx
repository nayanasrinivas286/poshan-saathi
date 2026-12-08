import React, { useEffect, useMemo, useState } from 'react';
import { Apple, CalendarDays, CheckCircle2, Info, Printer, Save, ShieldCheck } from 'lucide-react';
import './styles.css';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const labels = {
 en: { title:'Nutrition guidance for every child', intro:'Practical food ideas and healthy routines based on the concern recorded for the child.', choose:'Choose child', latest:'Latest measurement', none:'No measurement recorded yet.', weight:'Weight', height:'Height / length', concern:'Concern recorded by the worker', select:'Select a concern', notes:'Worker notes (optional)', hint:'Add observations or follow-up instructions...', save:'Save guidance', saving:'Saving...', foods:'Foods to include', habits:'Helpful daily habits', follow:'Follow-up', parent:'You can view the guidance shared by your Anganwadi worker. Contact them for an updated plan.', staff:'Select a concern after reviewing the child’s growth record with an approved growth chart. This page provides food guidance; it does not diagnose.', noGuidance:'No guidance has been saved for this child yet. Please contact the Anganwadi worker.', under6:'Below 6 months: continue exclusive breastfeeding. Do not start solid foods or other drinks unless advised by a qualified health professional. A growth concern needs prompt health-worker review.', six8:'6–8 months: continue breastfeeding and offer 2–3 small meals daily. Start with thick, soft, mashed foods and increase variety gradually.', nine23:'9–23 months: continue breastfeeding where possible; offer 3–4 meals and 1–2 nutritious snacks as the child wants.', over2:'2 years and older: offer regular family meals with different food groups and 1–2 nutritious snacks as needed.', safety:'Serve food in a texture and size suitable for the child. Avoid choking hazards, whole nuts for young children, and foods that may cause allergies. Maintain food and hand hygiene.', disclaimer:'Food supports healthy growth, but no single food guarantees extra height or rapid weight gain. This is educational guidance, not a medical diagnosis.', print:'Print guidance', recorded:'Recorded', age:'Age', months:'months', saved:'Nutrition guidance saved.' },
 kn: { title:'ಪ್ರತಿ ಮಗುವಿಗೂ ಪೌಷ್ಟಿಕ ಮಾರ್ಗದರ್ಶನ', intro:'ಮಗುವಿನ ದಾಖಲಾದ ಚಿಂತೆಗೆ ಅನುಗುಣವಾಗಿ ಆಹಾರ ಮತ್ತು ಆರೋಗ್ಯಕರ ದಿನಚರಿ ಸಲಹೆಗಳು.', choose:'ಮಗುವನ್ನು ಆಯ್ಕೆಮಾಡಿ', latest:'ಇತ್ತೀಚಿನ ಅಳತೆ', none:'ಇನ್ನೂ ಅಳತೆ ದಾಖಲಾಗಿಲ್ಲ.', weight:'ತೂಕ', height:'ಎತ್ತರ / ಉದ್ದ', concern:'ಕಾರ್ಯಕರ್ತರು ದಾಖಲಿಸಿದ ಚಿಂತೆ', select:'ಚಿಂತೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ', notes:'ಕಾರ್ಯಕರ್ತರ ಟಿಪ್ಪಣಿ (ಐಚ್ಛಿಕ)', hint:'ಗಮನಿಸಿದ ವಿಷಯಗಳು ಅಥವಾ ಮುಂದಿನ ಸಲಹೆಗಳನ್ನು ಬರೆಯಿರಿ...', save:'ಮಾರ್ಗದರ್ಶನ ಉಳಿಸಿ', saving:'ಉಳಿಸಲಾಗುತ್ತಿದೆ...', foods:'ಆಹಾರದಲ್ಲಿ ಸೇರಿಸಬೇಕಾದವು', habits:'ಉತ್ತಮ ದೈನಂದಿನ ಅಭ್ಯಾಸಗಳು', follow:'ಮುಂದಿನ ಕ್ರಮ', parent:'ಅಂಗನವಾಡಿ ಕಾರ್ಯಕರ್ತರು ಹಂಚಿದ ಮಾರ್ಗದರ್ಶನವನ್ನು ನೀವು ನೋಡಬಹುದು. ಹೊಸ ಸಲಹೆಗೆ ಅವರನ್ನು ಸಂಪರ್ಕಿಸಿ.', staff:'ಅನುಮೋದಿತ ಬೆಳವಣಿಗೆ ಚಾರ್ಟ್ ಪರಿಶೀಲಿಸಿದ ನಂತರ ಚಿಂತೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ. ಈ ಪುಟ ಆಹಾರ ಸಲಹೆ ನೀಡುತ್ತದೆ; ರೋಗನಿರ್ಣಯ ಮಾಡುವುದಿಲ್ಲ.', noGuidance:'ಈ ಮಗುವಿಗೆ ಇನ್ನೂ ಮಾರ್ಗದರ್ಶನ ಉಳಿಸಿಲ್ಲ. ಅಂಗನವಾಡಿ ಕಾರ್ಯಕರ್ತರನ್ನು ಸಂಪರ್ಕಿಸಿ.', under6:'6 ತಿಂಗಳಿಗಿಂತ ಕಡಿಮೆ: ತಾಯಿಹಾಲನ್ನು ಮಾತ್ರ ಮುಂದುವರಿಸಿ. ಆರೋಗ್ಯ ವೃತ್ತಿಪರರ ಸಲಹೆಯಿಲ್ಲದೆ ಘನ ಆಹಾರ ಆರಂಭಿಸಬೇಡಿ. ಬೆಳವಣಿಗೆಯ ಚಿಂತೆ ಇದ್ದರೆ ಆರೋಗ್ಯ ಕಾರ್ಯಕರ್ತರನ್ನು ಸಂಪರ್ಕಿಸಿ.', six8:'6–8 ತಿಂಗಳು: ತಾಯಿಹಾಲು ಮುಂದುವರಿಸಿ ಮತ್ತು ದಿನಕ್ಕೆ 2–3 ಬಾರಿ ಮೃದುವಾದ ಆಹಾರ ನೀಡಿ. ಆಹಾರದ ವೈವಿಧ್ಯವನ್ನು ನಿಧಾನವಾಗಿ ಹೆಚ್ಚಿಸಿ.', nine23:'9–23 ತಿಂಗಳು: ಸಾಧ್ಯವಾದರೆ ತಾಯಿಹಾಲು ಮುಂದುವರಿಸಿ; ದಿನಕ್ಕೆ 3–4 ಊಟ ಮತ್ತು 1–2 ಪೌಷ್ಟಿಕ ತಿಂಡಿ ನೀಡಿ.', over2:'2 ವರ್ಷ ಮೇಲ್ಪಟ್ಟ ಮಕ್ಕಳಿಗೆ: ವಿವಿಧ ಆಹಾರ ಗುಂಪುಗಳಿರುವ ಕುಟುಂಬದ ಊಟ ಮತ್ತು ಅಗತ್ಯವಿದ್ದರೆ 1–2 ಪೌಷ್ಟಿಕ ತಿಂಡಿ ನೀಡಿ.', safety:'ಮಗುವಿನ ವಯಸ್ಸಿಗೆ ತಕ್ಕ ಮೃದುವಾದ ಆಹಾರ ನೀಡಿ. ಉಸಿರುಗಟ್ಟಿಸುವ ಆಹಾರ ಮತ್ತು ಚಿಕ್ಕ ಮಕ್ಕಳಿಗೆ ಸಂಪೂರ್ಣ ಕಾಯಿ ತಪ್ಪಿಸಿ. ಅಲರ್ಜಿ ಮತ್ತು ಸ್ವಚ್ಛತೆಯ ಬಗ್ಗೆ ಗಮನಿಸಿ.', disclaimer:'ಆಹಾರವು ಆರೋಗ್ಯಕರ ಬೆಳವಣಿಗೆಗೆ ಸಹಾಯ ಮಾಡುತ್ತದೆ; ಆದರೆ ಯಾವುದೇ ಆಹಾರ ಎತ್ತರ ಅಥವಾ ತೂಕ ಹೆಚ್ಚಳವನ್ನು ಖಚಿತಪಡಿಸುವುದಿಲ್ಲ. ಇದು ವೈದ್ಯಕೀಯ ರೋಗನಿರ್ಣಯವಲ್ಲ.', print:'ಮಾರ್ಗದರ್ಶನ ಮುದ್ರಿಸಿ', recorded:'ದಾಖಲಿಸಿದ ದಿನಾಂಕ', age:'ವಯಸ್ಸು', months:'ತಿಂಗಳು', saved:'ಪೌಷ್ಟಿಕ ಮಾರ್ಗದರ್ಶನ ಉಳಿಸಲಾಗಿದೆ.' },
 hi: { title:'हर बच्चे के लिए पोषण मार्गदर्शन', intro:'बच्चे के लिए दर्ज चिंता के अनुसार भोजन और स्वस्थ दिनचर्या के सुझाव।', choose:'बच्चा चुनें', latest:'नवीनतम माप', none:'अभी कोई माप दर्ज नहीं है।', weight:'वज़न', height:'लंबाई / ऊँचाई', concern:'कार्यकर्ता द्वारा दर्ज चिंता', select:'चिंता चुनें', notes:'कार्यकर्ता की टिप्पणी (वैकल्पिक)', hint:'अवलोकन या आगे की सलाह लिखें...', save:'मार्गदर्शन सहेजें', saving:'सहेजा जा रहा है...', foods:'आहार में शामिल करें', habits:'रोज़ की अच्छी आदतें', follow:'आगे की देखभाल', parent:'आप आंगनवाड़ी कार्यकर्ता द्वारा साझा किया गया मार्गदर्शन देख सकते हैं। नई सलाह के लिए उनसे संपर्क करें।', staff:'स्वीकृत विकास चार्ट देखकर चिंता चुनें। यह पृष्ठ भोजन संबंधी मार्गदर्शन देता है, निदान नहीं करता।', noGuidance:'इस बच्चे के लिए अभी मार्गदर्शन सहेजा नहीं गया है। आंगनवाड़ी कार्यकर्ता से संपर्क करें।', under6:'6 महीने से कम: केवल स्तनपान जारी रखें। योग्य स्वास्थ्यकर्मी की सलाह के बिना ठोस भोजन शुरू न करें। विकास संबंधी चिंता हो तो स्वास्थ्यकर्मी से जल्द मिलें।', six8:'6–8 महीने: स्तनपान जारी रखें और दिन में 2–3 बार नरम भोजन दें। भोजन की विविधता धीरे-धीरे बढ़ाएँ।', nine23:'9–23 महीने: संभव हो तो स्तनपान जारी रखें; दिन में 3–4 भोजन और 1–2 पौष्टिक नाश्ते दें।', over2:'2 वर्ष से अधिक: अलग-अलग खाद्य समूहों वाला पारिवारिक भोजन और ज़रूरत के अनुसार 1–2 पौष्टिक नाश्ते दें।', safety:'बच्चे की उम्र के अनुसार नरम भोजन दें। दम घुटने वाले खाद्य पदार्थों और छोटे बच्चों को साबुत मेवे देने से बचें। एलर्जी और स्वच्छता का ध्यान रखें।', disclaimer:'भोजन स्वस्थ विकास में मदद करता है, लेकिन कोई एक भोजन लंबाई या तेज़ वज़न बढ़ने की गारंटी नहीं देता। यह चिकित्सीय निदान नहीं है।', print:'मार्गदर्शन प्रिंट करें', recorded:'दर्ज किया गया', age:'उम्र', months:'महीने', saved:'पोषण मार्गदर्शन सहेजा गया।' }
};

const options = {
 en:[['low-weight','Low weight for age'],['low-height','Low height for age'],['both','Low weight and low height'],['feeding','Difficulty eating / poor appetite'],['general','General healthy growth']],
 kn:[['low-weight','ವಯಸ್ಸಿಗೆ ಕಡಿಮೆ ತೂಕ'],['low-height','ವಯಸ್ಸಿಗೆ ಕಡಿಮೆ ಎತ್ತರ'],['both','ಕಡಿಮೆ ತೂಕ ಮತ್ತು ಕಡಿಮೆ ಎತ್ತರ'],['feeding','ತಿನ್ನುವ ತೊಂದರೆ / ಕಡಿಮೆ ಹಸಿವು'],['general','ಸಾಮಾನ್ಯ ಆರೋಗ್ಯಕರ ಬೆಳವಣಿಗೆ']],
 hi:[['low-weight','उम्र के अनुसार कम वज़न'],['low-height','उम्र के अनुसार कम लंबाई'],['both','कम वज़न और कम लंबाई'],['feeding','खाने में कठिनाई / कम भूख'],['general','सामान्य स्वस्थ विकास']]
};

const advice = {
 en:{
  'low-weight':{foods:['Soft khichdi with a little oil or ghee','Dal, well-cooked beans, egg, curd or paneer','Ragi porridge, banana, seasonal fruit and cooked vegetables','Smooth peanut paste only if age-appropriate and allergy-free'],habits:['Offer small, frequent meals and age-appropriate nutritious snacks.','Enrich usual home food instead of replacing meals with packaged snacks.','Sit with the child, encourage patiently and never force-feed.','Continue breastfeeding where age-appropriate.'],follow:['Track weight on the growth chart at the recommended interval.','If weight is falling, appetite is poor or the child is unwell, arrange a prompt review with an ANM/PHC or medical officer.','Do not give tonics or supplements unless prescribed.']},
  'low-height':{foods:['Dal, beans, egg, fish or paneer for protein','Milk or curd and other age-appropriate calcium-rich foods','Green leafy vegetables, pulses and vitamin-C-rich fruit','A varied diet with ragi, rice, wheat, vegetables and seasonal fruit'],habits:['Offer a varied diet; no single “height-increasing” food exists.','Keep regular meals and responsive feeding routines.','Support active play, adequate sleep and good hygiene.','Monitor growth consistently; height changes gradually.'],follow:['Low height needs review of the growth trend and possible health causes, not just extra food.','Arrange a review with an ANM/medical officer or paediatric clinician.','Do not use height powders, hormones or supplements without medical advice.']},
  both:{foods:['Energy-rich soft meals such as dal-rice khichdi with a little oil or ghee','Protein foods such as egg, dal, beans, curd or paneer','Ragi, banana, seasonal fruits and cooked vegetables','Frequent, age-appropriate meals with a mix of food groups'],habits:['Offer small, frequent meals and respond calmly to hunger and fullness.','Continue breastfeeding where age-appropriate and prepare food safely.','Record weight and height consistently using correct technique.','Do not force-feed or rely on sugary drinks and packaged foods.'],follow:['Low weight together with low height needs prompt assessment by a qualified health professional.','Contact the ANM/PHC or medical officer for an individual feeding and health plan.','Seek urgent care if the child is unusually sleepy, has swelling of both feet or is seriously unwell.']},
  feeding:{foods:['Soft familiar foods such as mashed dal-rice, khichdi or thick porridge','Egg, curd, dal or paneer when suitable for the child’s age','Different combinations of vegetables and seasonal fruit'],habits:['Keep regular, calm meal times with minimal distractions.','Offer small portions and allow time; do not force or punish.','Offer a refused food again another day in a different safe form.'],follow:['If the child repeatedly refuses food, loses weight or has difficulty swallowing, seek a health review.']},
  general:{foods:['Cereals or millets, pulses, vegetables and seasonal fruit','Egg, dal, beans, milk, curd or paneer for protein','Iron-rich foods such as pulses and leafy vegetables','Fresh, locally available and affordable ingredients'],habits:['Offer regular meals and age-appropriate nutritious snacks.','Encourage active play, sleep, handwashing and safe drinking water.','Use responsive feeding: encourage without forcing.','Continue routine weight and height monitoring.'],follow:['Discuss growth concerns or repeated illness with the Anganwadi worker or health professional.']}
 },
 kn:{
  'low-weight':{foods:['ಸ್ವಲ್ಪ ಎಣ್ಣೆ ಅಥವಾ ತುಪ್ಪ ಹಾಕಿದ ಮೃದುವಾದ ಖಿಚಡಿ','ಬೇಳೆ, ಚೆನ್ನಾಗಿ ಬೇಯಿಸಿದ ಕಾಳುಗಳು, ಮೊಟ್ಟೆ, ಮೊಸರು ಅಥವಾ ಪನೀರ್','ರಾಗಿಗಂಜಿ, ಬಾಳೆಹಣ್ಣು, ಋತುಮಾನ ಹಣ್ಣು ಮತ್ತು ಬೇಯಿಸಿದ ತರಕಾರಿಗಳು'],habits:['ಸಣ್ಣ ಪ್ರಮಾಣದಲ್ಲಿ ಆಗಾಗ್ಗೆ ಊಟ ಮತ್ತು ವಯಸ್ಸಿಗೆ ತಕ್ಕ ತಿಂಡಿ ನೀಡಿ.','ಪ್ಯಾಕೆಟ್ ತಿಂಡಿಗಳ ಬದಲು ಮನೆಯ ಆಹಾರವನ್ನು ಪೌಷ್ಟಿಕಗೊಳಿಸಿ.','ತಾಳ್ಮೆಯಿಂದ ಪ್ರೋತ್ಸಾಹಿಸಿ; ಬಲವಂತವಾಗಿ ತಿನ್ನಿಸಬೇಡಿ.','ವಯಸ್ಸಿಗೆ ತಕ್ಕಂತೆ ತಾಯಿಹಾಲು ಮುಂದುವರಿಸಿ.'],follow:['ಬೆಳವಣಿಗೆ ಚಾರ್ಟ್‌ನಲ್ಲಿ ಶಿಫಾರಸು ಮಾಡಿದ ಅವಧಿಯಲ್ಲಿ ತೂಕ ದಾಖಲಿಸಿ.','ತೂಕ ಕಡಿಮೆಯಾದರೆ ಅಥವಾ ಮಗು ಅನಾರೋಗ್ಯದಲ್ಲಿದ್ದರೆ ANM/PHC ಅಥವಾ ವೈದ್ಯರನ್ನು ಸಂಪರ್ಕಿಸಿ.','ವೈದ್ಯರ ಸಲಹೆಯಿಲ್ಲದೆ ಟಾನಿಕ್ ಅಥವಾ ಪೂರಕ ನೀಡಬೇಡಿ.']},
  'low-height':{foods:['ಪ್ರೋಟೀನ್‌ಗಾಗಿ ಬೇಳೆ, ಮೊಟ್ಟೆ, ಮೀನು ಅಥವಾ ಪನೀರ್','ವಯಸ್ಸಿಗೆ ಸೂಕ್ತವಾದ ಹಾಲು ಮತ್ತು ಮೊಸರು','ಹಸಿರು ಸೊಪ್ಪು, ಬೇಳೆ ಮತ್ತು ವಿಟಮಿನ್ C ಇರುವ ಹಣ್ಣುಗಳು','ರಾಗೀ, ಅಕ್ಕಿ, ಗೋಧಿ, ತರಕಾರಿ ಮತ್ತು ಹಣ್ಣುಗಳ ವೈವಿಧ್ಯಮಯ ಆಹಾರ'],habits:['ವಿವಿಧ ಆಹಾರ ನೀಡಿ; ಎತ್ತರ ಹೆಚ್ಚಿಸುವ ಒಂದೇ ಆಹಾರವಿಲ್ಲ.','ನಿಯಮಿತ ಊಟ ಮತ್ತು ಪ್ರೀತಿಯಿಂದ ತಿನ್ನಿಸುವ ಅಭ್ಯಾಸ ಇರಲಿ.','ಆಟ, ಸಾಕಷ್ಟು ನಿದ್ರೆ ಮತ್ತು ಸ್ವಚ್ಛತೆಗೆ ಬೆಂಬಲ ನೀಡಿ.','ಬೆಳವಣಿಗೆಯನ್ನು ನಿಯಮಿತವಾಗಿ ಗಮನಿಸಿ.'],follow:['ಕಡಿಮೆ ಎತ್ತರಕ್ಕೆ ಬೆಳವಣಿಗೆಯ ಇತಿಹಾಸ ಮತ್ತು ಆರೋಗ್ಯ ಕಾರಣಗಳ ಪರಿಶೀಲನೆ ಅಗತ್ಯ.','ANM ಅಥವಾ ವೈದ್ಯರನ್ನು ಸಂಪರ್ಕಿಸಿ.','ವೈದ್ಯರ ಸಲಹೆಯಿಲ್ಲದೆ ಎತ್ತರದ ಪುಡಿ ಅಥವಾ ಹಾರ್ಮೋನ್ ನೀಡಬೇಡಿ.']},
  both:{foods:['ಸ್ವಲ್ಪ ಎಣ್ಣೆ ಅಥವಾ ತುಪ್ಪ ಹಾಕಿದ ಬೇಳೆ-ಅನ್ನ ಖಿಚಡಿ','ಮೊಟ್ಟೆ, ಬೇಳೆ, ಕಾಳುಗಳು, ಮೊಸರು ಅಥವಾ ಪನೀರ್','ರಾಗೀ, ಬಾಳೆಹಣ್ಣು, ಋತುಮಾನ ಹಣ್ಣು ಮತ್ತು ಬೇಯಿಸಿದ ತರಕಾರಿಗಳು'],habits:['ಹಸಿವು ಮತ್ತು ಹೊಟ್ಟೆ ತುಂಬಿದ ಸೂಚನೆಗಳನ್ನು ಗಮನಿಸಿ ಸಣ್ಣ ಊಟ ನೀಡಿ.','ವಯಸ್ಸಿಗೆ ತಕ್ಕಂತೆ ತಾಯಿಹಾಲು ಮುಂದುವರಿಸಿ.','ಸರಿಯಾದ ವಿಧಾನದಲ್ಲಿ ತೂಕ ಮತ್ತು ಎತ್ತರ ದಾಖಲಿಸಿ.','ಬಲವಂತವಾಗಿ ತಿನ್ನಿಸಬೇಡಿ.'],follow:['ಕಡಿಮೆ ತೂಕ ಮತ್ತು ಎತ್ತರ ಎರಡೂ ಇದ್ದರೆ ಆರೋಗ್ಯ ವೃತ್ತಿಪರರನ್ನು ಶೀಘ್ರ ಸಂಪರ್ಕಿಸಿ.','ANM/PHC ಅಥವಾ ವೈದ್ಯರಿಂದ ವೈಯಕ್ತಿಕ ಆಹಾರ ಯೋಜನೆ ಪಡೆಯಿರಿ.','ಮಗು ಅತಿಯಾಗಿ ನಿದ್ರಿಸಿದರೆ ಅಥವಾ ಪಾದಗಳಲ್ಲಿ ಊತವಿದ್ದರೆ ತುರ್ತು ಆರೈಕೆ ಪಡೆಯಿರಿ.']},
  feeding:{foods:['ಮ್ಯಾಶ್ ಮಾಡಿದ ಬೇಳೆ-ಅನ್ನ, ಖಿಚಡಿ ಅಥವಾ ದಪ್ಪ ಗಂಜಿ','ವಯಸ್ಸಿಗೆ ತಕ್ಕಂತೆ ಮೊಟ್ಟೆ, ಮೊಸರು, ಬೇಳೆ ಅಥವಾ ಪನೀರ್','ವಿವಿಧ ತರಕಾರಿ ಮತ್ತು ಋತುಮಾನ ಹಣ್ಣುಗಳು'],habits:['ಶಾಂತ ವಾತಾವರಣದಲ್ಲಿ ನಿಯಮಿತ ಊಟದ ಸಮಯ ಇರಲಿ.','ಸಣ್ಣ ಪ್ರಮಾಣ ನೀಡಿ; ಬಲವಂತ ಮಾಡಬೇಡಿ.','ತಿರಸ್ಕರಿಸಿದ ಆಹಾರವನ್ನು ಮತ್ತೊಂದು ದಿನ ಬೇರೆ ರೂಪದಲ್ಲಿ ನೀಡಿ.'],follow:['ಮಗು ನಿರಂತರವಾಗಿ ಆಹಾರ ನಿರಾಕರಿಸಿದರೆ ಅಥವಾ ತೂಕ ಕಡಿಮೆಯಾದರೆ ಆರೋಗ್ಯ ಪರಿಶೀಲನೆ ಮಾಡಿಸಿ.']},
  general:{foods:['ಧಾನ್ಯಗಳು, ಸಿರಿಧಾನ್ಯಗಳು, ಬೇಳೆ, ತರಕಾರಿ ಮತ್ತು ಹಣ್ಣುಗಳು','ಮೊಟ್ಟೆ, ಬೇಳೆ, ಕಾಳುಗಳು, ಹಾಲು, ಮೊಸರು ಅಥವಾ ಪನೀರ್','ಬೇಳೆ ಮತ್ತು ಹಸಿರು ಸೊಪ್ಪಿನಂತಹ ಕಬ್ಬಿಣಾಂಶಯುಕ್ತ ಆಹಾರಗಳು'],habits:['ನಿಯಮಿತ ಊಟ ಮತ್ತು ವಯಸ್ಸಿಗೆ ತಕ್ಕ ತಿಂಡಿ ನೀಡಿ.','ಆಟ, ನಿದ್ರೆ, ಕೈತೊಳೆಯುವಿಕೆ ಮತ್ತು ಶುದ್ಧ ನೀರನ್ನು ಉತ್ತೇಜಿಸಿ.','ಬಲವಂತ ಮಾಡದೆ ಪ್ರೀತಿಯಿಂದ ತಿನ್ನಿಸಿ.','ತೂಕ ಮತ್ತು ಎತ್ತರವನ್ನು ಗಮನಿಸಿ.'],follow:['ಬೆಳವಣಿಗೆಯ ಬಗ್ಗೆ ಚಿಂತೆ ಇದ್ದರೆ ಅಂಗನವಾಡಿ ಅಥವಾ ಆರೋಗ್ಯ ಕಾರ್ಯಕರ್ತರನ್ನು ಸಂಪರ್ಕಿಸಿ.']}
 },
 hi:{
  'low-weight':{foods:['थोड़े तेल या घी वाली नरम खिचड़ी','प्रोटीन के लिए अच्छी तरह पकी दाल, बीन्स, अंडा, दही या पनीर','रागी का दलिया, केला, मौसमी फल और पकी सब्ज़ियाँ'],habits:['उम्र के अनुसार थोड़ी-थोड़ी मात्रा में बार-बार भोजन दें।','पैकेट स्नैक्स की जगह घर के भोजन को पौष्टिक बनाएँ।','धैर्य से प्रोत्साहित करें और ज़बरदस्ती न खिलाएँ।','उम्र के अनुसार स्तनपान जारी रखें।'],follow:['विकास चार्ट में सुझाए गए समय पर वज़न दर्ज करें।','वज़न घटे या बच्चा बीमार हो तो ANM/PHC या डॉक्टर से मिलें।','डॉक्टर की सलाह के बिना टॉनिक या सप्लीमेंट न दें।']},
  'low-height':{foods:['प्रोटीन के लिए दाल, बीन्स, अंडा, मछली या पनीर','उम्र के अनुसार दूध और दही','हरी पत्तेदार सब्ज़ियाँ, दालें और विटामिन C वाले फल','रागी, चावल, गेहूँ, सब्ज़ियों और मौसमी फलों वाला विविध भोजन'],habits:['विविध भोजन दें; लंबाई बढ़ाने वाला कोई एक भोजन नहीं है।','नियमित भोजन और प्यार से खिलाने की आदत रखें।','खेल, पर्याप्त नींद और स्वच्छता को बढ़ावा दें।','विकास की नियमित निगरानी करें।'],follow:['कम लंबाई के लिए विकास रिकॉर्ड और स्वास्थ्य कारणों की जाँच ज़रूरी है।','ANM या डॉक्टर से सलाह लें।','बिना सलाह के हाइट पाउडर या हार्मोन न दें।']},
  both:{foods:['थोड़े तेल या घी वाली दाल-चावल की खिचड़ी','अंडा, दाल, बीन्स, दही या पनीर','रागी, केला, मौसमी फल और पकी सब्ज़ियाँ'],habits:['भूख और पेट भरने के संकेत देखकर थोड़ी मात्रा में भोजन दें।','उम्र के अनुसार स्तनपान जारी रखें।','सही तरीके से वज़न और लंबाई दर्ज करें।','ज़बरदस्ती न खिलाएँ।'],follow:['कम वज़न और कम लंबाई दोनों होने पर स्वास्थ्यकर्मी से जल्द जाँच कराएँ।','ANM/PHC या डॉक्टर से व्यक्तिगत भोजन योजना लें।','बच्चा बहुत सुस्त हो या पैरों में सूजन हो तो तुरंत चिकित्सा लें।']},
  feeding:{foods:['मैश की हुई दाल-चावल, खिचड़ी या गाढ़ा दलिया','उम्र के अनुसार अंडा, दही, दाल या पनीर','अलग-अलग सब्ज़ियाँ और मौसमी फल'],habits:['शांत वातावरण में नियमित भोजन का समय रखें।','कम मात्रा दें और समय दें; ज़बरदस्ती न करें।','मना किए गए भोजन को किसी और दिन दूसरे सुरक्षित रूप में दें।'],follow:['बच्चा बार-बार भोजन मना करे या वज़न घटे तो जाँच कराएँ।']},
  general:{foods:['अनाज, मोटे अनाज, दालें, सब्ज़ियाँ और मौसमी फल','अंडा, दाल, बीन्स, दूध, दही या पनीर','दालों और हरी पत्तेदार सब्ज़ियों जैसे आयरन वाले खाद्य पदार्थ'],habits:['नियमित भोजन और उम्र के अनुसार पौष्टिक नाश्ता दें।','खेल, नींद, हाथ धोने और साफ़ पानी को बढ़ावा दें।','बिना ज़बरदस्ती प्यार से खिलाएँ।','वज़न और लंबाई की नियमित निगरानी करें।'],follow:['विकास की चिंता या बार-बार बीमारी होने पर आंगनवाड़ी या स्वास्थ्यकर्मी से बात करें।']}
 }
};

function ageText(age, t) {
 if (age < 6) return t.under6;
 if (age <= 8) return t.six8;
 if (age <= 23) return t.nine23;
 return t.over2;
}

export default function NutritionGuidance({ children = [], role, lang = 'en', selectedChild, onSaved }) {
 const locale = ['en','kn','hi'].includes(lang) ? lang : 'en';
 const t = labels[locale];
 const [childId, setChildId] = useState(selectedChild?._id || children[0]?._id || '');
 const [concern, setConcern] = useState('');
 const [notes, setNotes] = useState('');
 const [saving, setSaving] = useState(false);
 const child = useMemo(() => children.find(item => item._id === childId) || null, [children, childId]);
 useEffect(() => {
  if (selectedChild?._id) setChildId(selectedChild._id);
  else if (!children.some(item => item._id === childId)) setChildId(children[0]?._id || '');
 }, [selectedChild?._id, children, childId]);
 const latest = [...(child?.measurements || [])].sort((a,b) => new Date(b.date)-new Date(a.date))[0];
 const history = [...(child?.nutritionGuidance || [])].sort((a,b) => new Date(b.createdAt)-new Date(a.createdAt));
 const saved = history[0];
 const activeConcern = role === 'parent' ? saved?.concern : concern;
 const content = activeConcern ? advice[locale][activeConcern] : null;
 const underSix = Number(child?.ageMonths) < 6;
 const concernName = options[locale].find(item => item[0] === activeConcern)?.[1] || '';

 async function save(event) {
  event.preventDefault();
  if (!child || !concern || role === 'parent') return;
  setSaving(true);
  try {
   const response = await fetch(API + '/children/' + child._id + '/nutrition-guidance', {
    method:'POST',
    headers:{'Content-Type':'application/json',Authorization:'Bearer ' + (localStorage.getItem('poshanToken') || '')},
    body:JSON.stringify({concern,notes})
   });
   const data = await response.json().catch(() => ({}));
   if (!response.ok) throw new Error(data.message || 'Unable to save guidance');
   setNotes('');
   onSaved?.(data);
  } catch (error) {
   window.alert(error.message || 'Unable to save guidance');
  } finally { setSaving(false); }
 }

 if (!children.length) return <div className="nutrition-empty"><div>🌱</div><h3>{t.choose}</h3><p>{t.noGuidance}</p></div>;

 return <section className="nutrition-page">
  <div className="nutrition-intro">
   <div className="nutrition-intro-icon"><Apple size={24}/></div>
   <div><div className="eyebrow">POSHAN SAATHI • CHILD WELLNESS</div><h2>{t.title}</h2><p>{t.intro}</p></div>
   <button className="outline-btn nutrition-print" type="button" onClick={() => window.print()}><Printer size={16}/>{t.print}</button>
  </div>
  <div className="nutrition-layout">
   <div className="panel nutrition-child-panel">
    <div className="panel-head"><div><h3>{t.choose}</h3><p>{child?.ageMonths ?? '—'} {t.months} · {child?.gender || ''}</p></div><ShieldCheck size={20}/></div>
    <select className="nutrition-child-select" value={childId} onChange={event => {setChildId(event.target.value);setConcern('');}}>
     {children.map(item => <option key={item._id} value={item._id}>{item.childName}</option>)}
    </select>
    {child && <div className="nutrition-measure"><h4>{t.latest}</h4>{latest ? <div className="nutrition-measure-grid">
     <div><small>{t.weight}</small><b>{latest.weightKg} kg</b></div><div><small>{t.height}</small><b>{latest.heightCm} cm</b></div>
     <div className="nutrition-measure-date"><CalendarDays size={14}/>{new Date(latest.date).toLocaleDateString()}</div>
    </div> : <p className="muted">{t.none}</p>}</div>}
   </div>
   <div className="panel nutrition-advice-panel">
    {role !== 'parent' ? <>
     <div className="panel-head"><div><h3>{t.concern}</h3><p>{t.staff}</p></div></div>
     <form onSubmit={save} className="nutrition-form">
      <label className="field"><span>{t.concern}</span><select required value={concern} onChange={event => setConcern(event.target.value)}>
       <option value="">{t.select}</option>{options[locale].map(([key,label]) => <option key={key} value={key}>{label}</option>)}
      </select></label>
      <label className="field"><span>{t.notes}</span><textarea rows="2" maxLength="500" value={notes} placeholder={t.hint} onChange={event => setNotes(event.target.value)}/></label>
      <button className="primary-btn" type="submit" disabled={!concern || saving}><Save size={16}/>{saving ? t.saving : t.save}</button>
     </form>
    </> : <div className="parent-guidance-note"><Info size={18}/><span>{t.parent}</span></div>}
    {content ? <div className="nutrition-recommendation">
     <div className="nutrition-recommendation-head"><span className="nutrition-status-tag">{concernName}</span>{role === 'parent' && saved?.createdAt && <small>{t.recorded}: {new Date(saved.createdAt).toLocaleDateString()}</small>}</div>
     {underSix ? <div className="nutrition-age-note"><b>{t.age}: {child?.ageMonths ?? '—'} {t.months}</b><p>{ageText(Number(child.ageMonths), t)}</p></div> : <>
      <h3>{t.foods}</h3><ul>{content.foods.map(item => <li key={item}><CheckCircle2 size={16}/><span>{item}</span></li>)}</ul>
      <h3>{t.habits}</h3><ul>{content.habits.map(item => <li key={item}><CheckCircle2 size={16}/><span>{item}</span></li>)}</ul>
      <h3>{t.follow}</h3><ul>{content.follow.map(item => <li key={item}><Info size={16}/><span>{item}</span></li>)}</ul>
      <div className="nutrition-age-note"><b>{t.age}: {child?.ageMonths ?? '—'} {t.months}</b><p>{ageText(Number(child.ageMonths), t)}</p></div>
     </>}
     <div className="notice nutrition-safety"><Info size={16}/><span>{t.safety}</span></div>
     <p className="nutrition-disclaimer">{t.disclaimer}</p>
    </div> : <div className="nutrition-empty-inline"><p>{role === 'parent' ? t.noGuidance : t.select}</p></div>}
   </div>
  </div>
  {role !== 'parent' && saved && <div className="panel nutrition-history"><div className="panel-head"><div><h3>{t.recorded}: {new Date(saved.createdAt).toLocaleDateString()}</h3><p>{saved.concern}</p></div></div>{saved.notes && <p>{saved.notes}</p>}</div>}
 </section>;
}
