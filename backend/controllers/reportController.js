import Report from '../models/Report.js';

// Upload report
const uploadReport = async (req, res) => {
    try {
        const { title, reportDate, reportType, fileUrl } = req.body;
        
        const report = await Report.create({
            user: req.user._id,
            title,
            fileUrl: fileUrl || 'https://via.placeholder.com/300x400/007bff/ffffff?text=Report+Sample',
            fileType: 'image',
            reportDate: reportDate || new Date(),
            reportType,
            aiSummary: {
                english: "Sample analysis: All parameters are within normal range. Continue with current medication.",
                urdu: "Sample analysis: Tamam parameters normal hain. Current medication jari rakhein."
            },
            abnormalValues: [],
            doctorQuestions: ["What should I discuss in my next visit?", "Any dietary recommendations?"],
            dietaryAdvice: { 
                avoid: ["High sugar foods", "Fried items"],
                recommended: ["Fresh fruits", "Vegetables", "Lean protein"]
            },
            homeRemedies: ["Drink plenty of water", "Get adequate sleep", "Regular exercise"],
            riskLevel: "low"
        });

        res.status(201).json({
            message: 'Report created successfully',
            report
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get all reports for user
const getReports = async (req, res) => {
    try {
        const reports = await Report.find({ user: req.user._id })
            .sort({ reportDate: -1 });
        
        res.json(reports);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get single report
const getReportById = async (req, res) => {
    try {
        const report = await Report.findOne({ 
            _id: req.params.id, 
            user: req.user._id 
        });
        
        if (!report) {
            return res.status(404).json({ message: 'Report not found' });
        }
        
        res.json(report);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Delete report
const deleteReport = async (req, res) => {
    try {
        const report = await Report.findOne({ 
            _id: req.params.id, 
            user: req.user._id 
        });
        
        if (!report) {
            return res.status(404).json({ message: 'Report not found' });
        }
        
        await Report.findByIdAndDelete(req.params.id);
        
        res.json({ message: 'Report deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export { uploadReport, getReports, getReportById, deleteReport };