const grpc = require("@grpc/grpc-js");
const protoLoader = require("@grpc/proto-loader");
const PROTO_PATH = `${__dirname}/nlp.proto`;
const EventEmitter = require('events');


class GrpcConnector extends EventEmitter {
    constructor() {
        super();
        this.loaderOptions = {
            keepCase: true,
            longs: String,
            enums: String,
            defaults: true,
            oneofs: true,
        };
        this.grpcObj = null;
        this.clientStub = null;
    }

    startGrpc() {
        console.log("inside startGrpc")

        this.grpcObj = protoLoader.loadSync(PROTO_PATH, this.loaderOptions);
        const NLPService = grpc.loadPackageDefinition(this.grpcObj).NLPService;

        this.clientStub = new NLPService(
            process.env.NLP_GRPC_URL || "localhost:50051",
            grpc.credentials.createInsecure()
        );

        this.on('SendIntentToNLP', async (NLPDetails) => {
            try {
                console.log("SendIntentToNLP", NLPDetails);
                this.clientStub.GetIntents({ message: NLPDetails.message }, (err, data) => {
                    if (err) {
                        console.log("NLP error", err);
                        this.emit('ErrorFromNLP', err);
                        return;
                    }
                    this.emit('IntentFromNLP', data.intent);
                });
            } catch (error) {
                console.log("error", error);
                this.emit('ErrorFromNLP', error);
            }
        });
    }
}

module.exports = GrpcConnector;
