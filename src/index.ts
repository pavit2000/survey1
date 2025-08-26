import { Request, Response } from 'express';
import { createSurvey, getAnswersBySurveyId, getSurveyById, getSurveys, submitResponses } from './SurveyController';

import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import { runMigrations } from "./db";
import { get } from 'axios';

dotenv.config();

//const { runMig } = require("./db");

const app = express();
//app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(express.json());
//app.use(cookieParser());


// index.js (continued)
app.get('/', (req: Request, res: Response) => {
    console.log('Route hit');
    res.send('Hello from the Express API!');
});

app.get('/users', (req: Request, res: Response) => {
    const users = [{ id: 1, name: 'Alice' }, { id: 2, name: 'Bob' }];
    console.log("Users:", users);
    res.json(users); 
});

// make api for creating user
// get answers by (survey id)
app.get('/answers/:surveyId', async (req: Request, res: Response) => {
    const surveys = await getAnswersBySurveyId(req, res);
    // Fetch and return a list of survey
    res.status(200).json(surveys);
});


app.post('/surveys', (req: Request, res: Response) => {
    const survey = req.body;
    console.log('Received survey:', survey);
    createSurvey(req, res);
    // Here you would typically save the survey to your database
    res.status(201).json({ message: 'Survey created', survey });
});

app.get('/surveys/:id', async (req: Request, res: Response) => {
    const survey = await getSurveyById(req, res);
    console.log(survey);
    res.json(survey);
});

app.get('/surveys', async (req: Request, res: Response) => {
    // Fetch and return a list of surveys
    const surveys = await getSurveys(req, res);
    res.json(surveys);
});

app.post('/questions/submit', (req: Request, res: Response) => {
    const answers = req.body;
    submitResponses(req, res);
    console.log('Received question responses:', answers);
    // Here you would typically save the responses to your database
    res.status(201).json({ message: 'Responses submitted', answers });
});

// Run migrations on boot
runMigrations();

const PORT = Number(process.env.PORT || 4000);
app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));

module.exports = app; // optional
