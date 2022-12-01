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
        //this.startGrpc();
    }

    startGrpc() {
        //console.log(`${PROTO_PATH}`);
        console.log("inside startGrpc")

        this.grpcObj = protoLoader.loadSync(PROTO_PATH, this.loaderOptions);
        const NLPService = grpc.loadPackageDefinition(this.grpcObj).NLPService; 
        
        this.clientStub = new NLPService(
            "localhost:50051",
            grpc.credentials.createInsecure()
        );

        this.on('SendIntentToNLP', async (NLPDetails) => {
            try {
                console.log("SendIntentToNLP",NLPDetails)
                let intents = this.clientStub.GetIntents({message:NLPDetails.message}, (err, data)=>{
                    console.log("err",err);
                    //console.log("data",data);
                    //console.log("intents",intents);
                    this.emit('IntentFromNLP', data.intent)
                });
                
    
            } catch (error) {
                console.log("error",error)
                this.emit('ErrorFromNLP', error)
            }
        });
    }



}

module.exports = GrpcConnector;
