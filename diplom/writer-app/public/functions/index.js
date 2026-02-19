const { onRequest, onCall } = require("firebase-functions/v2/https");
const admin = require("firebase-admin");

admin.initializeApp();

// Функция для создания нового проекта (документа)
exports.createProject = onCall(async (request) => {
    // Проверка, что пользователь вошел в систему
    if (!request.auth) {
        throw new Error("unauthenticated");
    }

    const { title, content } = request.data;
    const uid = request.auth.uid;

    try {
        // Логика бэкенда: создаем запись в Firestore
        const docRef = await admin.firestore().collection("projects").add({
            title: title || "Без названия",
            content: content || "",
            userId: uid,
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
            lastModified: admin.firestore.FieldValue.serverTimestamp()
        });

        return { id: docRef.id, status: "success" };
    } catch (error) {
        console.error("Ошибка при создании:", error);
        throw new Error("internal");
    }
});