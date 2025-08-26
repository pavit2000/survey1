export interface Survey {
    id: string,
    title: string,
    description?: string,
    createdAt: string,
    updatedAt: string,
}

export interface Question {
    id: string,
    surveyId: string,
    title: string,
    description: string,
    type: 'text' | 'multiple-choice' | 'rating',
    isRequired: boolean,
    options?: string[],
    position: number,
}

export interface CreateSurveyRequest {
    id: string,
    name: string,
    questions: CreateQuestionRequest[],
}

export interface CreateQuestionRequest {
    title: string,
    description?: string,
    type: string,
    is_required: boolean,
    position: number,
}