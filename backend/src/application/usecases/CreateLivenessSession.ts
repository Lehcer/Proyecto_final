
import { RekognitionService } from "../../infrastructure/services/RekognitionService";

export class CreateLivenessSession {
    constructor(
        private readonly service: RekognitionService
    ) {}

    async execute(): Promise<string> {
        return this.service.createSession();
    }
}
