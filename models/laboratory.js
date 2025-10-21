import mongoose from "mongoose";


const LabShema = new mongoose.Schema({
    LabName :{
        type : String,
        required : true
    },Location:{
        type : String,
        required : true
    },contactNumber:{
        type : String,
        required : true
    },test : [{
        testName : {type : String, required : true},
        price : {type : Number, required : true},
        description : {type : String, required : true}
    }],

},{
    timestamps : true
});

export default mongoose.model('laboratory',LabShema)



