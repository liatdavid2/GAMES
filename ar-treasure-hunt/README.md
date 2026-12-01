# Magic Character Studio – חד הקרן

סטודיו סטטי להקלטת חד קרן מונפש עם קול בעברית. אין Backend, אין חשבון ואין API key.

## הפעלה
1. העלו את תוכן התיקייה (כולל assets) למאגר GitHub.
2. Settings → Pages → Deploy from a branch → main / root → Save.
3. פתחו את כתובת האתר ב-HTTPS, לחצו הפעלת מצלמה ומיקרופון ואשרו הרשאות.
4. כתבו את החידה, התחילו הקלטה, דברו מול המצלמה וסיימו. שמרו את קובץ הווידאו.

לבדיקה מקומית: `python -m http.server 8000` מתוך התיקייה, ואז http://localhost:8000. פתיחת index.html ישירות אינה מומלצת. ניתן לבדוק את הדמות במצב הדגמה ולשנות את המחוונים ידנית ללא מצלמה.

## שילוב במשחק יום ההולדת
העתיקו את הסרטון לתיקיית videos של המשחק והוסיפו נגן HTML video לתחנה הרלוונטית. למשל `<video src="videos/unicorn.webm" controls playsinline></video>`. בחרו את הסיומת שהתקבלה בפועל. הסרטון נשמר על רקע לבן; הוא אינו כולל ערוץ שקיפות. לחוויית AR מלאה בזמן המשחק יש להוסיף תמיכה בנפרד.

## טכנולוגיה ומגבלות
- עיבוד מקומי באמצעות Canvas, MediaPipe Face Landmarker ו-MediaRecorder. טעינת MediaPipe והמודל מאינטרנט (jsDelivr ו-Google Storage); אין שליחת פריימים או קול לשירותים האלה בקוד זה.
- אנימציית 2D מבוססת על תמונת מקור ומצבי עיוות מקומיים לפה ולעיניים, לא מודל 3D ולא סנכרון פונמות מדויק. הטיית הראש מיוצגת כהטיית הדמות כולה.
- במקרה שמודל הפנים לא נטען, יש ניסיון להנפשת הפה לפי עוצמת המיקרופון. אין מעקב עיניים במצב זה.
- הפלט MP4 או WebM לפי תמיכת הדפדפן. מגבלת הקלטה 120 שניות. הדפדפן צריך להישאר פתוח בחזית.
- `build_frames.py` הוא כלי פיתוח אופציונלי (Python, OpenCV, NumPy, Pillow) ליצירת ספרייטים מחדש; אינו נדרש להפעלת האתר.

## מקורות ורישיונות
הדמות נוצרה במיוחד למשחק באמצעות יצירת תמונה ב-ChatGPT; אין כאן שימוש מכוון בדמות מזוהה או במוזיקה מסחרית. אין הבטחה לבלעדיות או להיעדר זכויות צד ג'. אין קובצי שמע חיצוניים; המפעיל מקליט את קולו בהסכמתו. MediaPipe הוא פרויקט צד ג' (Apache 2.0); ראו https://github.com/google-ai-edge/mediapipe/blob/master/LICENSE ואת תנאי המודל בנפרד לפני הפצה מסחרית. הספרייה והמודל נטענים מרחוק ואינם מצורפים ל-ZIP. קוד הסטודיו נוצר עבור הפרויקט.


## Version 2 — improved speech animation
- Mouth uses 24 opening states × 3 subtle speech shapes. Upper lip remains anchored. Eyes unchanged.
- Hybrid mode (default) combines jaw/lip landmarks, blendshapes and microphone level; audio-only and face-only modes are available. Microphone sensitivity is adjustable.
- `build_mouth.py` regenerates the updated mouth sprites. The original `build_frames.py` is for the legacy sprites; if you run it, run `build_mouth.py` afterward.
- Replace all deployed files (including assets/mouth.png). Hard refresh if needed. No new runtime libraries or backend.
- Speech animation is approximate, not phoneme-based Hebrew lip sync. Camera and recording require a real-device test.
