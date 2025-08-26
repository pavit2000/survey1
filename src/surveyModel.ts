import { Survey, Question, CreateSurveyRequest } from './types/survey';
const { db } = require('./db');

export class SurveyModel {
    static async createSurvey(data: CreateSurveyRequest): Promise<Survey> {
        // const client = await db.provide();

        try {   
            const createSurveyTx = db.transaction((data: CreateSurveyRequest): Survey => {
                // 1) Insert survey
                const insertSurvey = db.prepare("INSERT INTO surveys (name) VALUES (?)");
                const res = insertSurvey.run(data.name);
                const surveyId = Number(res.lastInsertRowid);
            
                // 2) Prepare once, run many
                const insertQuestion = db.prepare(
                `INSERT INTO questions
                    (survey_id, title, description, type, is_required, position)
                VALUES (?, ?, ?, ?, ?, ?)`
                );
            
                for (const q of data.questions) {
                insertQuestion.run(
                    surveyId,
                    q.title,
                    q.description ?? null,
                    q.type,
                    q.is_required ? 1 : 0,
                    q.position
                );
                }
                console.log("------");
                console.log(data.questions);
            
                // 3) Return inserted survey row (optional fetch)
                return db.prepare("SELECT * FROM surveys WHERE id = ?").get(surveyId) as Survey;
            
            });
            const survey = createSurveyTx(data);
            console.log("------");
            console.log(survey);
            return survey;
            // // await client.query('BEGIN');
            // const insert = db.prepare('INSERT INTO surveys (name) VALUES (?)');
            // const result = insert.run(data.name);
            // console.log("------")
            
            // // Get last inserted row
            // const survey = db.prepare('SELECT * FROM surveys WHERE id = ?').get(result.lastInsertRowid);
            // console.log(survey);            

            // for (const question of data.questions) {
            //     db.prepare(
            //         'INSERT INTO questions (survey_id, title, description, type, is_required, position) VALUES ($1, $2, $3, $4, $5, $6)',
            //         [survey.id, question.title, question. description, question.input_type, question.is_required, question.order_index]
            //     );
            // }
        } catch (error) {
            // await client.query('ROLLBACK');
            throw error;
        } finally {
        }
    }

    static async findById(id: string): Promise<(Survey & { questions: Question[] }) | null> {
        const survey = db.prepare("SELECT * FROM surveys WHERE id = ?").get(Number(id)) as Survey | undefined;
        if (!survey) return null;
    
        const questions = db
          .prepare("SELECT * FROM questions WHERE survey_id = ? ORDER BY position")
          .all(Number(id)) as Question[];
        
        console.log(questions);
        return { ...survey, questions };
    }
    
    static async findAll(): Promise<Survey[]> {
        return db.prepare("SELECT * FROM surveys ORDER BY created_at DESC").all() as Survey[];
    }

    static async submitResponses(answers: any[], user_id: Number): Promise<void> {
        const insert = db.prepare(
            `INSERT INTO answers (question_id, ans_text, user_id) VALUES (?, ?, ?)`
        );
        const insertMany = db.transaction((answers: any[]) => {
            for (const a of answers) {
                insert.run(a.question_id, a.ans_text, user_id);
            }
        });
        insertMany(answers);
    }

    static async getAnswersBySurveyId(surveyId: string): Promise<any[]> {
        const query = `
            SELECT a.id, a.question_id, a.ans_text, a.user_id, q.survey_id, q.title AS question_title, q.type AS question_type
            FROM answers a
            JOIN questions q ON a.question_id = q.id
            WHERE q.survey_id = ?
            ORDER BY a.id
        `;
        return db.prepare(query).all(Number(surveyId)) as any[];
    };
}
