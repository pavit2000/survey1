import { Request, Response } from 'express';
import { SurveyModel }  from './surveyModel';

export const createSurvey = async (req: Request, res: Response) => {
    try {
        const survey = await SurveyModel.createSurvey(req.body);
    } catch (error) {
        console.error('Error creating survey:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const getSurveyById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const survey = await SurveyModel.findById(id);
        if (!survey) {
            return res.status(404).json({ error: 'Survey not found' });
        }
        return survey;
    } catch (error) {
        console.error('Error fetching survey:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const getSurveys = async (req: Request, res: Response) => {
    try {
        const surveys = await SurveyModel.findAll();
        return surveys;
    } catch (error) {
        console.error('Error fetching surveys:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const submitResponses = async (req: Request, res: Response) => {
    try {
        const answers = req.body.answers;
        const user_id = req.body.user_id;
        await SurveyModel.submitResponses(answers, user_id);
    } catch (error) {
        console.error('Error submitting responses:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const getAnswersBySurveyId = async (req: Request, res: Response) => {
    try {
        const { surveyId } = req.params;
        const answers = await SurveyModel.getAnswersBySurveyId(surveyId);
        return answers;
    }
    catch (error) {
        console.error('Error fetching answers:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
