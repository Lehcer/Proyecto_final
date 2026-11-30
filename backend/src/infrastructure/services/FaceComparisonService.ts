import {
    RekognitionClient,
    CompareFacesCommand
} from "@aws-sdk/client-rekognition";

export class FaceComparisonService {

    private client = new RekognitionClient({
        region: process.env.AWS_REGION || "us-east-1"
    });

    async compareFaces(
        baseImage: string,
        referenceImage: string
    ) {

        const source = Buffer.from(
            baseImage.replace(/^data:image\/[^;]+;base64,/, ""),
            "base64"
        );

        const target = Buffer.from(
            referenceImage.replace(/^data:image\/[^;]+;base64,/, ""),
            "base64"
        );

        const response = await this.client.send(
            new CompareFacesCommand({
                SourceImage: {
                    Bytes: source
                },
                TargetImage: {
                    Bytes: target
                },
                SimilarityThreshold: 0
            })
        );

        const matches = response.FaceMatches ?? [];

        const similarity = Math.max(
            0,
            ...matches.map(face => face.Similarity ?? 0)
        );

        return {
            similarity: Number(similarity.toFixed(2)),
            matched: similarity >= 90
        };
    }
}
